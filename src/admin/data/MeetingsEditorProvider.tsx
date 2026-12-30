import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { usePreview } from './PreviewProvider';
import { createPreviewSeed } from './preview-service';
import { contentRequest } from '../../lib/content-api';
import { downloadBlob } from '../../lib/download';
import { buildMeetingsChanges, requestMeetingsUpdate, type MeetingsSectionData, type MeetingsChanges } from './section-live';
import type { CommitteeRecord, MeetingRecord } from './contracts';

type MeetingsSnapshot = MeetingsSectionData & { revision: number };
export type MeetingsContextValue = {
  meetings: MeetingRecord[];
  committees: CommitteeRecord[];
  update: (key: 'meetings' | 'committees', value: MeetingRecord[] | CommitteeRecord[]) => void;
  meetingsMode: boolean;
  meetingsReady: boolean;
  meetingsDirty: boolean;
  meetingsError: string;
  meetingsMessage: string;
  meetingsRevision: number | null;
  meetingsBusy: boolean;
  meetingsUncertain: boolean;
  meetingsPublicEnabled: boolean;
  commitMeetings: <K extends keyof MeetingsSectionData>(key: K, value: MeetingsSectionData[K]) => Promise<boolean>;
  reloadMeetings: () => Promise<boolean>;
  backupMeetings: () => void;
};
const Context = createContext<MeetingsContextValue | null>(null);

export function MeetingsEditorProvider({ children }: { children: ReactNode }) {
  const preview = usePreview();
  const browserMode = 'sandboxMode' in preview && preview.sandboxMode;
  const enabled = !browserMode && Boolean(preview.databaseStatus?.meetings_content_enabled);
  const publicEnabled = Boolean(preview.databaseStatus?.public_meetings_enabled);

  const [seed] = useState(() => {
    const s = createPreviewSeed().data;
    return { committees: s.committees, meetings: s.meetings };
  });
  const [data, setData] = useState<MeetingsSectionData>({ committees: seed.committees, meetings: seed.meetings });
  const [revision, setRevision] = useState<number | null>(null);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [uncertain, setUncertain] = useState(false);
  const running = useRef(false);
  const mounted = useRef(true);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);

  const backupMeetings = () => downloadBlob(
    new Blob([JSON.stringify({ schema_version: 1, scope: 'meetings', exported_at: new Date().toISOString(), revision, unsaved: dirty, data }, null, 2)], { type: 'application/json' }),
    'blue-oak-meetings-drafts.json',
  );

  async function run(operation: 'load' | 'update', candidate: MeetingsSectionData = data, changes: MeetingsChanges = { committees: candidate.committees, meetings: candidate.meetings }) {
    if (!enabled || running.current) return false;
    running.current = true; setBusy(true); setError(''); setMessage('');
    try {
      if (operation !== 'load' && (revision === null || uncertain)) throw new Error('Back up your edit and reload saved section drafts before continuing.');
      let next: MeetingsSnapshot;
      if (operation === 'load') {
        const result = await contentRequest<{ data: MeetingsSnapshot }>('/api/admin/sections/meetings/snapshot');
        next = result.data;
      } else {
        const result = await requestMeetingsUpdate(changes, revision, publicEnabled, contentRequest);
        next = result as MeetingsSnapshot;
      }
      if (!next || !Number.isSafeInteger(next.revision) || next.revision < 0 ||
          !Array.isArray(next.committees) || !next.committees.every((r: unknown) => r && typeof r === 'object') ||
          !Array.isArray(next.meetings) || !next.meetings.every((r: unknown) => r && typeof r === 'object')) {
        throw new Error('The section service returned invalid data. Back up your edit and reload.');
      }
      if (!mounted.current) return false;
      const first = operation === 'load' && next.revision === 0;
      setData(first ? { committees: seed.committees, meetings: seed.meetings } : { committees: next.committees as CommitteeRecord[], meetings: next.meetings as MeetingRecord[] });
      setRevision(next.revision);
      setDirty(first);
      setUncertain(false);
      setMessage(
        first
          ? 'Review all initial bundled content. The first Save & Update makes this starting section public.'
          : operation === 'load'
            ? 'Current section loaded. Save & Update applies your selected changes to the public website.'
            : 'Saved and updated the public website. No separate Publish step is needed.',
      );
      return true;
    } catch (e) {
      if (mounted.current) {
        setError(e instanceof Error ? e.message : 'Section request failed. Back up your edit and reload before retrying.');
        if (operation !== 'load') setUncertain(true);
      }
      return false;
    } finally {
      running.current = false;
      if (mounted.current) setBusy(false);
    }
  }

  async function commitMeetings<K extends keyof MeetingsSectionData>(key: K, value: MeetingsSectionData[K]) {
    if (!enabled) return false;
    if (running.current || revision === null || uncertain) {
      setError('Wait for saving to finish, or download a backup and reload after a failed write.');
      return false;
    }
    if (!(['committees', 'meetings'] as const).includes(key as 'committees' | 'meetings')) {
      setError('This editor cannot change another section.');
      return false;
    }
    if (!publicEnabled) { setError('Public delivery is disabled. No update was sent.'); return false; }
    const candidate = { ...data, [key]: structuredClone(value) };
    const changes = buildMeetingsChanges(data, candidate, revision === 0);
    if (!Object.keys(changes).length) { setMessage('No changes to update.'); return true; }
    setData(candidate); setDirty(true);
    return run('update', candidate, changes);
  }

  function update(key: 'meetings' | 'committees', value: MeetingRecord[] | CommitteeRecord[]) {
    if (!enabled) {
      preview.update(key as Parameters<typeof preview.update>[0], value as Parameters<typeof preview.update>[1]);
      return;
    }
    if (running.current || revision === null || uncertain) {
      setError('Wait for saved section drafts to load, or back up and reload after a failed write.');
      return;
    }
    setData(old => ({ ...old, [key]: structuredClone(value) }));
    setDirty(true);
    setMessage('Changes are not saved yet. Save & Update makes the selected changes public.');
  }

  useEffect(() => { void preview.checkDatabaseStatus(); }, []);
  useEffect(() => { if (enabled) void run('load'); }, [enabled]);
  useEffect(() => {
    if (!enabled || !dirty) return;
    const warn = (event: BeforeUnloadEvent) => { event.preventDefault(); event.returnValue = ''; };
    window.addEventListener('beforeunload', warn);
    return () => window.removeEventListener('beforeunload', warn);
  }, [enabled, dirty]);

  const value: MeetingsContextValue = {
    meetings: enabled ? data.meetings : preview.meetings,
    committees: enabled ? data.committees : preview.committees,
    update,
    meetingsMode: enabled,
    meetingsReady: revision !== null,
    meetingsDirty: dirty,
    meetingsRevision: revision,
    meetingsBusy: busy,
    meetingsError: error,
    meetingsMessage: message,
    meetingsUncertain: uncertain,
    meetingsPublicEnabled: publicEnabled,
    commitMeetings,
    reloadMeetings: () => run('load'),
    backupMeetings,
  };
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useMeetingsEditor() {
  const ctx = useContext(Context);
  if (!ctx) throw new Error('useMeetingsEditor must be used inside MeetingsEditorProvider.');
  return ctx;
}
export function useMeetingsControls() {
  return useContext(Context);
}
