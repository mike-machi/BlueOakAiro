import { contentRequest, type ContentStatus } from '../../lib/content-api';
export type ManagedArea = 'council' | 'staff' | 'announcements';
export interface OverviewState {
  state: 'loading' | 'ready' | 'disabled' | 'error';
  source?: 'mysql' | 'browser';
  count?: number;
  revision?: number;
  publicEnabled?: boolean;
  error?: string;
}
export const loadingOverview = (): Record<ManagedArea, OverviewState> => ({
  council: { state: 'loading' }, staff: { state: 'loading' }, announcements: { state: 'loading' },
});
type Request = <T>(path: string) => Promise<T>;
/** Read only. Never change an editor's working state just to populate a card. */
export async function readOverviewArea(area: ManagedArea, status: ContentStatus, request: Request = contentRequest): Promise<OverviewState> {
  const enabled = area === 'council'
    ? status.authentication_configured && status.council_membership_enabled !== false
    : status[area === 'staff' ? 'staff_content_enabled' : 'announcements_content_enabled'] === true;
  const publicEnabled = area === 'council'
    ? status.public_councils_enabled ?? (status.source === 'mysql' ? true : undefined)
    : status[area === 'staff' ? 'public_staff_enabled' : 'public_announcements_enabled'];
  if (!enabled) return { state: 'disabled', publicEnabled };
  const path = area === 'council' ? '/api/admin/governance/snapshot' : `/api/admin/sections/${area}/snapshot`;
  const response = await request<{ data: Record<string, unknown> }>(path);
  const data = response?.data;
  const keys = area === 'council' ? ['people', 'positions', 'appointments'] : area === 'staff' ? ['categories', 'staff'] : ['announcements'];
  if (!data || !Number.isSafeInteger(data.revision) || Number(data.revision) < 0 || !keys.every(key =>
    Array.isArray(data[key]) && (data[key] as unknown[]).every(row => row !== null && typeof row === 'object' && !Array.isArray(row)))) {
    throw new Error('The saved section response was invalid. Open the section to investigate.');
  }
  const key = area === 'council' ? 'positions' : area;
  const records = data[key] as { status?: string }[];
  return { state: 'ready', source: 'mysql', count: records.filter(row => row.status !== 'archived').length, revision: Number(data.revision), publicEnabled };
}
