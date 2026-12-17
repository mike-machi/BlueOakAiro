import type { CouncilKey, PublicGovernance } from '../data/governance-membership';

/** Reject malformed or private DTOs; never substitute bundled people for a failed managed roster. */
export function assertPublicCouncilData(value: unknown): PublicGovernance {
  const fail = (): never => { throw new Error('Published council membership is unavailable.'); };
  const object = (v: unknown): Record<string, unknown> => v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : fail();
  const root = object(value);
  const fields = {
    people: ['id','display_name','public_email','bio','image','imageAlt'],
    positions: ['id','committee_key','section','role','representation','grade_label','classroom_label','teacher_label','sort_order','show_vacancy'],
    appointments: ['id','person_id','position_id','term_start','term_end','nominated','school_year','note','email_override','show_email','show_photo'],
  } as const;
  if (Object.keys(root).some(k => !Object.prototype.hasOwnProperty.call(fields, k))) fail();
  for (const key of ['people','positions','appointments'] as const) {
    const list = root[key];
    if (!Array.isArray(list) || list.length > 1000) fail();
    const ids = new Set<string>();
    for (const item of list as unknown[]) {
      const row = object(item), allowed: readonly string[] = fields[key];
      if (Object.keys(row).length !== allowed.length || Object.keys(row).some(k => !allowed.includes(k))) fail();
      for (const name of allowed) {
        const field = row[name];
        if (['show_vacancy','show_email','show_photo'].includes(name)) { if (typeof field !== 'boolean') fail(); }
        else if (name === 'sort_order') { if (!Number.isSafeInteger(field) || Number(field) < 0 || Number(field) > 100000) fail(); }
        else if (typeof field !== 'string' || field.length > 6000) fail();
      }
      const id = row.id as string;
      if (!/^[A-Za-z0-9_-]{1,160}$/.test(id) || ids.has(id)) fail();
      ids.add(id);
    }
  }
  const data = value as PublicGovernance;
  const people = new Map(data.people.map(p => [p.id,p]));
  const positions = new Map(data.positions.map(p => [p.id,p]));
  const occupied = new Set<string>();
  for (const p of data.positions) {
    if (!['bocc','bofc','bopc'].includes(p.committee_key) || !['members','officers','liaisons','representatives'].includes(p.section) || ((p.committee_key === 'bopc') === (p.section === 'members')) || !p.role.trim()) fail();
  }
  for (const a of data.appointments) {
    if (!people.has(a.person_id) || !positions.has(a.position_id) || occupied.has(a.position_id)) fail();
    occupied.add(a.position_id);
    for (const month of [a.term_start,a.term_end,a.nominated]) if (month && !/^(19|20|21)\d{2}-(0[1-9]|1[0-2])$/.test(month)) fail();
    if (a.term_start && a.term_end && a.term_start > a.term_end) fail();
    if (!a.show_email && a.email_override) fail();
    if (a.email_override && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(a.email_override)) fail();
  }
  for (const p of data.people) {
    const roles = data.appointments.filter(a => a.person_id === p.id);
    if (!p.display_name.trim() || !roles.length) fail();
    if (p.public_email && (!roles.some(a => a.show_email) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.public_email))) fail();
    if ((p.image || p.imageAlt) && !roles.some(a => a.show_photo)) fail();
    if (p.image) {
      if (!/^(?:\/(?!\/)|https:\/\/)/.test(p.image) || /[\\\u0000-\u0020\u007f]/.test(p.image)) fail();
      try {
        const image = new URL(p.image, 'https://public.invalid');
        const path = decodeURIComponent(image.pathname).replace(/\/{2,}/g, '/').toLowerCase();
        if (image.protocol !== 'https:' || image.username || image.password || path === '/api/admin' || path.startsWith('/api/admin/')) fail();
      } catch { fail(); }
    }
  }
  return data;
}

export function councilMemberCount(data: PublicGovernance, council: CouncilKey) {
  const seats = new Set(data.positions.filter(p => p.committee_key === council).map(p => p.id));
  const people = new Set(data.people.map(p => p.id));
  return new Set(data.appointments.filter(a => seats.has(a.position_id) && people.has(a.person_id)).map(a => a.person_id)).size;
}

export async function loadPublicCouncils(transport: {
  readStatus: () => Promise<{ public_councils_enabled?: boolean }>;
  readPublished: () => Promise<unknown>;
}): Promise<{ source: 'bundled' | 'published'; data: PublicGovernance | null }> {
  const status = await transport.readStatus();
  // Missing property is compatible with the previous server during staged installation.
  if (status.public_councils_enabled === false || status.public_councils_enabled === undefined) return { source: 'bundled', data: null };
  if (status.public_councils_enabled !== true) throw new Error('Invalid public council status.');
  const result = await transport.readPublished();
  if (!result || typeof result !== 'object' || !('data' in result)) throw new Error('Published council membership is unavailable.');
  return { source: 'published', data: assertPublicCouncilData(result.data) };
}
