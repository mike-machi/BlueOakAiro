import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { Button } from "../components/ui/button";
import { staffData as bundledStaff } from "../data/staff";
import { announcements as bundledNews } from "../data/announcements";
import { committees as bundledCommittees, currentFiscalYear as bundledYear } from "../data/meeting-documents";
import { archivedYears as bundledArchives } from "../data/archived-meetings";
import { contentRequest, readContentStatus, assertContentData, type PublicContentData } from "./content-api";
import { databasePublicViews } from "./public-content-views";
import { PublicCouncilProvider } from './PublicCouncilProvider';
const bundled = {staffData:bundledStaff,announcements:bundledNews,committees:bundledCommittees,archivedYears:bundledArchives,currentFiscalYear:bundledYear};
type ContextValue = typeof bundled & { source: "bundled" | "mysql" | null; state: "loading" | "ready" | "error"; error: string | null; retry: () => void };
const Context = createContext<ContextValue | null>(null);
export function PublicContentProvider({children}:{children:ReactNode}) {
  const [state,setState]=useState<ContextValue["state"]>("loading");
  const [source,setSource]=useState<ContextValue["source"]>(null);
  const [data,setData]=useState<PublicContentData | null>(null);
  const [error,setError]=useState<string | null>(null);
  const [attempt,setAttempt]=useState(0);
  useEffect(() => {
    let current=true;
    setState("loading");setError(null);
    (async()=>{
      try {
        const status=await readContentStatus(); if(!current)return; setSource(status.source);
        if(status.source === "mysql") { const result=await contentRequest<{data:PublicContentData}>("/api/public/snapshot"); if(!current)return; setData(assertContentData(result.data)); }
        else setData(null);
        if(current)setState("ready");
      } catch(e) {if(current){setError(e instanceof Error ? e.message : "Published content is unavailable.");setState("error");}}
    })();
    return()=>{current=false;};
  },[attempt]);
  const views=useMemo(()=>source === "mysql" && data ? databasePublicViews(data) : bundled,[source,data]);
  return <Context.Provider value={{...views,source,state,error,retry:()=>setAttempt(n=>n+1)}}><PublicCouncilProvider>{children}</PublicCouncilProvider></Context.Provider>;
}
export function usePublicContent() {const value=useContext(Context);if(!value)throw new Error("Public content provider is missing.");return value;}
export function PublicContentNotice({label,content:override}:{label:string;content?:Pick<ContextValue,'state'|'error'|'retry'>}) {
  const base=usePublicContent();
  const content=override||base;
  return <section className="max-w-7xl mx-auto px-6 py-12" aria-label={label} aria-live="polite">
    <h2 className="text-2xl font-heading text-oak-blue mb-4">{label}</h2>
    {content.state === "loading" ? <div role="status"><span className="sr-only">Loading {label}</span><div className="grid gap-4 md:grid-cols-3">{[0,1,2].map(i=><div key={i} className="h-32 rounded-xl bg-oak-sand/40 motion-safe:animate-pulse" />)}</div></div> : <div role="alert" className="space-y-4"><p>{content.error || "Published content is temporarily unavailable."}</p><div className="flex gap-3"><Button variant="outline" onClick={content.retry}>Try again</Button><Button asChild variant="ghost"><Link to="/contact">Contact the school</Link></Button></div></div>}
  </section>;
}
