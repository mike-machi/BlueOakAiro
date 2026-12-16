import type { GovernanceData, GovernanceSnapshot } from '../../data/governance-membership';
import type { ContentStatus } from '../../lib/content-api';
export type CouncilOperation = 'load' | 'save' | 'publish';
export type CouncilState = { data: GovernanceData; revision: number | null; dirty: boolean };
export type CouncilRequest = <T>(path: string, method?: string, body?: unknown) => Promise<T>;
export function councilAccess(status: ContentStatus | null) {
  return status?.authentication_configured === true && status.council_membership_enabled === true;
}
export function assertCouncilSnapshot(value: unknown): GovernanceSnapshot {
  const v = value as GovernanceSnapshot;
  if (!v || v.schema_version !== 2 || !Number.isSafeInteger(v.revision) || v.revision < 0 ||
      !['people','positions','appointments'].every(k => Array.isArray(v[k as keyof GovernanceData]))) throw new Error('Invalid council snapshot. Keep a backup before reloading.');
  const editorial = (r: unknown): r is GovernanceData['people'][number] => {
    const x = r as GovernanceData['people'][number];
    return !!x && typeof x.id === 'string' && !!x.id && ['draft','published','archived'].includes(x.status) && typeof x.reviewed === 'boolean' && ['review_note','source_url'].every(k => typeof x[k as keyof typeof x] === 'string');
  };
  const strings = (r: object, keys: string[]) => keys.every(k => typeof (r as Record<string,unknown>)[k] === 'string');
  if (!v.people.every(p => editorial(p) && strings(p,['display_name','public_email','bio','image','imageAlt'])) ||
      !v.positions.every(p => editorial(p) && strings(p,['role','representation','grade_label','classroom_label','teacher_label']) && ['bocc','bofc','bopc'].includes(p.committee_key) && ['members','officers','liaisons','representatives'].includes(p.section) && Number.isSafeInteger(p.sort_order) && typeof p.show_vacancy === 'boolean') ||
      !v.appointments.every(a => editorial(a) && strings(a,['person_id','position_id','term_start','term_end','nominated','school_year','note','email_override']) && typeof a.show_email === 'boolean' && typeof a.show_photo === 'boolean')) throw new Error('Council records are malformed. Existing edits were not replaced.');
  for (const rows of [v.people,v.positions,v.appointments]) if (new Set(rows.map(r => r.id)).size !== rows.length) throw new Error('Council identifiers are duplicated. Existing edits were not replaced.');
  if (v.appointments.some(a => !v.people.some(p => p.id === a.person_id) || !v.positions.some(p => p.id === a.position_id))) throw new Error('Council membership references are incomplete. Existing edits were not replaced.');
  return structuredClone(v);
}
/** Explicit user actions only. Never changes live flags, creates accounts, or inserts a bundled roster. */
export async function requestCouncil(operation: CouncilOperation, state: CouncilState, status: ContentStatus | null, request: CouncilRequest, discardConfirmed = false) {
  if (!councilAccess(status)) throw new Error('Council membership is disabled or private access is unavailable. No council request was sent.');
  if (operation === 'load' && state.dirty && !discardConfirmed) throw new Error('Back up and confirm before replacing unsaved council edits.');
  if (operation !== 'load' && state.revision === null) throw new Error('Load saved council drafts before saving or publishing.');
  if (operation === 'publish' && state.dirty) throw new Error('Save council drafts before publishing.');
  const path = '/api/admin/governance/snapshot' + (operation === 'publish' ? '/publish' : operation === 'save' && state.revision === 0 ? '/reconcile' : '');
  const method = operation === 'load' ? 'GET' : operation === 'publish' || state.revision === 0 ? 'POST' : 'PUT';
  const body = operation === 'load' ? undefined : operation === 'publish' ? {expected_revision:state.revision} : {data:{schema_version:2,...structuredClone(state.data)},expected_revision:state.revision};
  const response = await request<{data:unknown}>(path,method,body);
  return assertCouncilSnapshot(response.data);
}
export function councilDraftCount(data: GovernanceData) {
  const positions = new Set(data.positions.filter(p => p.status !== 'archived').map(p => p.id));
  const people = new Set(data.people.filter(p => p.status !== 'archived').map(p => p.id));
  return new Set(data.appointments.filter(a => a.status !== 'archived' && positions.has(a.position_id) && people.has(a.person_id)).map(a => a.person_id)).size;
}
