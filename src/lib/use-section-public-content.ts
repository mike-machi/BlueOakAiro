import { useEffect, useState } from 'react';
import { usePublicContent } from './PublicContentProvider';
import { contentRequest, readContentStatus, type PublicContentData } from './content-api';
import { databasePublicViews } from './public-content-views';
// Browser preview remains a local demonstration, never production MySQL.
const sandboxContentEnabled = import.meta.env.DEV && import.meta.env.VITE_SANDBOX_CONTENT !== 'false';
export type PublicSection = 'staff' | 'announcements' | 'meetings';
/** Per-consumer section state: a Staff outage must never take meetings or councils offline. */
export function useSectionPublicContent(section: PublicSection) {
  const base = usePublicContent();
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<'checking' | 'fallback' | 'ready' | 'error'>(sandboxContentEnabled ? 'fallback' : 'checking');
  const [data, setData] = useState<Partial<PublicContentData> | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    if (sandboxContentEnabled) return;
    let current = true; setState('checking'); setError(null);
    (async () => {
      try {
        const status = await readContentStatus();
        if (!current) return;
        const flagKey = section === 'staff' ? 'public_staff_enabled' : section === 'announcements' ? 'public_announcements_enabled' : 'public_meetings_enabled';
        if (!status[flagKey]) { setState('fallback'); return; }
        const result = await contentRequest<{ data: Partial<PublicContentData> }>(`/api/public/sections/${section}/snapshot`);
        if (!current) return;
        const keys = section === 'staff' ? ['categories', 'staff'] as const
          : section === 'announcements' ? ['announcements'] as const
          : ['committees', 'meetings'] as const;
        if (!result.data || !keys.every(key => Array.isArray(result.data[key]) && result.data[key]!.every(row => row && typeof row === 'object'))) throw new Error('Published section content is unavailable. Contact the school or try again.');
        setData(result.data); setState('ready');
      } catch (e) { if (current) { setError(e instanceof Error ? e.message : 'Published section content is unavailable.'); setState('error'); } }
    })();
    return () => { current = false; };
  }, [section, attempt]);
  if (state === 'fallback') return base;
  const projected = data ? databasePublicViews({ categories: [], staff: [], announcements: [], committees: [], meetings: [], ...data }) : null;
  const sectionResult = state === 'ready' && projected
    ? section === 'staff' ? { staffData: projected.staffData }
      : section === 'announcements' ? { announcements: projected.announcements }
      : { committees: projected.committees, archivedYears: projected.archivedYears, currentFiscalYear: projected.currentFiscalYear }
    : {};
  return { ...base, ...sectionResult, state: state === 'checking' ? 'loading' as const : state, error, retry: () => { base.retry(); setAttempt(n => n + 1); } };
}
