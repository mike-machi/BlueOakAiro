import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../components/ui/button';
import type { PublicGovernance } from '../data/governance-membership';
import { ContentApiError, contentRequest, readContentStatus } from './content-api';
import { loadPublicCouncils } from './council-public';

type Value = { state: 'loading' | 'ready' | 'unpublished' | 'error'; source: 'bundled' | 'published' | null; data: PublicGovernance | null; retry: () => void };
const Context = createContext<Value | null>(null);
export function PublicCouncilProvider({ children }: { children: ReactNode }) {
  const [result,setResult] = useState<Omit<Value,'retry'>>({ state: 'loading',source: null,data: null });
  const [attempt,setAttempt] = useState(0);
  useEffect(() => {
    let current = true;
    setResult({ state: 'loading',source: null,data: null });
    void loadPublicCouncils({ readStatus: async () => { const status: unknown = await readContentStatus(); return status as { public_councils_enabled?: boolean }; },readPublished: () => contentRequest('/api/public/governance') })
      .then(value => { if (current) setResult({ state: 'ready',...value }); })
      .catch(error => { if (current) setResult({ state: error instanceof ContentApiError && error.code === 'COUNCIL_NOT_PUBLISHED' ? 'unpublished' : 'error',source: 'published',data: null }); });
    return () => { current = false; };
  },[attempt]);
  return <Context.Provider value={{ ...result,retry: () => setAttempt(n => n + 1) }}>{children}</Context.Provider>;
}
export function usePublicCouncils() {
  const value = useContext(Context);
  if (!value) throw new Error('Public council provider is missing.');
  return value;
}
export function PublicCouncilNotice({ label }: { label: string }) {
  const content = usePublicCouncils();
  return <section className="max-w-7xl mx-auto px-6 py-8" aria-label={label} aria-live="polite">
    <h2 className="text-2xl font-heading text-oak-blue mb-4">{label}</h2>
    {content.state === 'loading' ? <div role="status"><span className="sr-only">Loading {label}</span><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[0,1,2].map(i => <div key={i} className="h-40 rounded-xl bg-oak-sand/40 motion-safe:animate-pulse" />)}</div></div>
      : <div role={content.state === 'error' ? 'alert' : 'status'} className="space-y-4">
        <p>{content.state === 'unpublished' ? 'Updated council membership has not been published yet. Please contact the school for current membership information.' : 'Council membership is temporarily unavailable. Other school information is still available.'}</p>
        <div className="flex flex-wrap gap-3"><Button variant="outline" onClick={content.retry}>Try again</Button><Button asChild variant="ghost"><Link to="/contact">Contact the school</Link></Button></div>
      </div>}
  </section>;
}
