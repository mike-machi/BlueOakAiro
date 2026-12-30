import type {ContentData} from '../../lib/content-api';
export type LiveSection = 'staff'|'announcements';
export type SectionData = Pick<ContentData,'categories'|'staff'|'announcements'>;
export type SectionChanges = Partial<SectionData>;
export function buildSectionChanges(section:LiveSection, before:SectionData, after:SectionData, initial=false):SectionChanges {
  const keys = section === 'staff' ? ['categories','staff'] as const : ['announcements'] as const;
  const changes:SectionChanges = {};
  for (const key of keys) {
    const previous = before[key] as {id:string}[], rows = after[key] as {id:string}[];
    if (previous.some(row => !rows.some(next => next.id === row.id))) throw new Error('Permanent deletion is disabled. Archive records instead.');
    const selected = initial ? rows : rows.filter(row => JSON.stringify(row) !== JSON.stringify(previous.find(old => old.id === row.id)));
    if (selected.length || initial) Object.assign(changes,{[key]:structuredClone(selected)});
  }
  return changes;
}
type Request = <T>(path:string, method?:string, body?:unknown)=>Promise<T>;
export async function requestSectionUpdate(section:LiveSection, changes:SectionChanges, revision:number|null, publicEnabled:boolean, request:Request, fieldMode?:'order'|'pin') {
  if (!publicEnabled) throw new Error('Public delivery is disabled. Save & Update is unavailable; no update was sent.');
  if (revision === null || !Number.isSafeInteger(revision) || revision < 0) throw new Error('Load the current section before updating.');
  const result = await request<{data:Partial<SectionData>&{revision:number}}>(`/api/admin/sections/${section}/snapshot/update-live`,'POST',{changes,expected_revision:revision,...(fieldMode?{field_mode:fieldMode}:{})});
  const next = result.data, keys = section === 'staff' ? ['categories','staff'] as const : ['announcements'] as const;
  if (!next || !Number.isSafeInteger(next.revision) || next.revision <= revision || !keys.every(key => Array.isArray(next[key]) && next[key]!.every(row => row && typeof row === 'object' && !Array.isArray(row)))) throw new Error('The update service returned invalid data. Keep your edit, back it up and reload before retrying.');
  return next;
}

// ── Meetings section live helpers ────────────────────────────────────────────
import type { CommitteeRecord, MeetingRecord } from './contracts';
export type MeetingsSectionData = { committees: CommitteeRecord[]; meetings: MeetingRecord[] };
export type MeetingsChanges = Partial<MeetingsSectionData>;
export function buildMeetingsChanges(before: MeetingsSectionData, after: MeetingsSectionData, initial = false): MeetingsChanges {
  const changes: MeetingsChanges = {};
  for (const key of ['committees', 'meetings'] as const) {
    const previous = before[key] as { id: string }[], rows = after[key] as { id: string }[];
    if (previous.some(row => !rows.some(next => next.id === row.id))) throw new Error('Permanent deletion is disabled. Archive records instead.');
    const selected = initial ? rows : rows.filter(row => JSON.stringify(row) !== JSON.stringify(previous.find(old => old.id === row.id)));
    if (selected.length || initial) Object.assign(changes, { [key]: structuredClone(selected) });
  }
  return changes;
}
export async function requestMeetingsUpdate(changes: MeetingsChanges, revision: number | null, publicEnabled: boolean, request: Request) {
  if (!publicEnabled) throw new Error('Public delivery is disabled. Save & Update is unavailable; no update was sent.');
  if (revision === null || !Number.isSafeInteger(revision) || revision < 0) throw new Error('Load the current section before updating.');
  const result = await request<{ data: Partial<MeetingsSectionData> & { revision: number } }>('/api/admin/sections/meetings/snapshot/update-live', 'POST', { changes, expected_revision: revision });
  const next = result.data;
  if (!next || !Number.isSafeInteger(next.revision) || next.revision <= revision || !(['committees', 'meetings'] as const).every(key => Array.isArray(next[key]) && next[key]!.every(row => row && typeof row === 'object' && !Array.isArray(row)))) throw new Error('The update service returned invalid data. Keep your edit, back it up and reload before retrying.');
  return next;
}
