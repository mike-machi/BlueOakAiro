import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { usePreview } from './PreviewProvider';
import { createPreviewSeed } from './preview-service';
import { contentRequest, type ContentData } from '../../lib/content-api';
import { downloadBlob } from '../../lib/download';
import { Button } from '../../components/ui/button';
import {buildSectionChanges,requestSectionUpdate,type SectionChanges} from './section-live';
export type ContentSection = 'staff' | 'announcements';
type ScopedData = Pick<ContentData, 'categories' | 'staff' | 'announcements'>;
type SectionSnapshot = Partial<ScopedData> & {revision:number};
type ContextValue = ReturnType<typeof usePreview> & {
  sectionMode:boolean; section:ContentSection; sectionReady:boolean; sectionDirty:boolean;
  sectionError:string; sectionMessage:string; sectionRevision:number|null; sectionBusy:boolean;
  sectionUncertain:boolean; sectionPublicEnabled:boolean;
  commitSection:<K extends keyof ScopedData>(key:K,value:ScopedData[K],fieldMode?:'order'|'pin')=>Promise<boolean>;
  reloadSection:()=>Promise<boolean>; saveSection:()=>Promise<boolean>; backupSection:()=>void;
};
const Context = createContext<ContextValue|null>(null);
export function SectionEditorProvider({section,children}:{section:ContentSection;children:ReactNode}) {
  const preview = usePreview();
  const browserMode = 'sandboxMode' in preview && preview.sandboxMode;
  const enabled = !browserMode && Boolean(preview.databaseStatus?.[section === 'staff' ? 'staff_content_enabled' : 'announcements_content_enabled']);
  // Use shipped public content for an explicitly reviewed first save, never browser-local legacy drafts.
  const [seed] = useState(() => createPreviewSeed().data);
  const [data,setData] = useState<ScopedData>({categories:seed.categories,staff:seed.staff,announcements:seed.announcements});
  const [revision,setRevision] = useState<number|null>(null), [dirty,setDirty] = useState(false), [busy,setBusy] = useState(false);
  const [error,setError] = useState(''), [message,setMessage] = useState(''), [uncertain,setUncertain] = useState(false);
  const running = useRef(false), mounted = useRef(true);
  useEffect(()=>{mounted.current=true;return()=>{mounted.current=false;};},[]);
  const select = (value:ScopedData) => section==='staff' ? {categories:value.categories,staff:value.staff} : {announcements:value.announcements};
  const backupSection = () => downloadBlob(new Blob([JSON.stringify({schema_version:1,scope:section,exported_at:new Date().toISOString(),revision,unsaved:dirty,data:select(data)},null,2)],{type:'application/json'}),`blue-oak-${section}-drafts.json`);
  const publicEnabled=Boolean(preview.databaseStatus?.[section==='staff'?'public_staff_enabled':'public_announcements_enabled']);
  async function run(operation:'load'|'update', candidate:ScopedData=data, changes:SectionChanges=select(candidate), fieldMode?:'order'|'pin') {
    if (!enabled || running.current) return false;
    running.current=true;setBusy(true);setError('');setMessage('');
    try {
      if(operation!=='load' && (revision===null || uncertain)) throw new Error('Back up your edit and reload saved section drafts before continuing.');
      const next=operation==='load'
        ? (await contentRequest<{data:SectionSnapshot}>(`/api/admin/sections/${section}/snapshot`)).data
        : await requestSectionUpdate(section,changes,revision,publicEnabled,contentRequest,fieldMode);
      const keys=section==='staff'?['categories','staff'] as const:['announcements'] as const;
      if(!next || !Number.isSafeInteger(next.revision) || next.revision<0 || !keys.every(key=>Array.isArray(next[key])&&next[key]!.every(row=>row&&typeof row==='object'))) throw new Error('The section service returned invalid data. Back up your edit and reload.');
      if(!mounted.current)return false;
      const first=operation==='load'&&next.revision===0;
      setData(old=>({...old,...(first?select(seed):select(next as ScopedData))}));
      setRevision(next.revision);setDirty(first);setUncertain(false);
      setMessage(first?'Review all initial bundled content. The first Save & Update makes this starting section public.':operation==='load'?'Current section loaded. Save & Update applies your selected changes to the public website.':'Saved and updated the public website. No separate Publish step is needed.');
      return true;
    } catch(e) {
      if(mounted.current){setError(e instanceof Error?e.message:'Section request failed. Back up your edit and reload before retrying.');if(operation!=='load')setUncertain(true);}
      return false;
    } finally {running.current=false;if(mounted.current)setBusy(false);}
  }
  async function commitSection<K extends keyof ScopedData>(key:K,value:ScopedData[K],fieldMode?:'order'|'pin') {
    if(!enabled)return false;
    if(running.current||revision===null||uncertain){setError('Wait for saving to finish, or download a backup and reload after a failed write.');return false;}
    if(!(section==='staff'?['categories','staff']:['announcements']).includes(key)){setError('This editor cannot change another section.');return false;}
    if(!publicEnabled){setError('Public delivery is disabled. No update was sent.');return false;}
    const candidate={...data,[key]:structuredClone(value)};
    const changes=buildSectionChanges(section,data,candidate,revision===0);
    if(!Object.keys(changes).length){setMessage('No changes to update.');return true;}
    setData(candidate);setDirty(true);
    // Send the selected delta explicitly: React state has not updated yet.
    return run('update',candidate,changes,fieldMode);
  }
  useEffect(()=>{void preview.checkDatabaseStatus();},[]);
  useEffect(()=>{if(enabled)void run('load');},[enabled]);
  useEffect(()=>{if(!enabled||!dirty)return;const warn=(event:BeforeUnloadEvent)=>{event.preventDefault();event.returnValue='';};window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn);},[enabled,dirty]);
  const update:typeof preview.update=(key,value)=>{
    if(!enabled){preview.update(key,value);return;}
    if(running.current||revision===null||uncertain){setError('Wait for saved section drafts to load, or back up and reload after a failed write.');return;}
    if(!(section==='staff'?['categories','staff']:['announcements']).includes(key)){setError('This editor cannot change another section.');return;}
    setData(old=>({...old,[key]:structuredClone(value)}));setDirty(true);setMessage('Changes are not saved yet. Save & Update makes the selected changes public.');
  };
  if(!browserMode&&!preview.databaseStatus)return <section className="admin-panel admin-stack" aria-label="Checking section connection"><h2>Checking content service</h2>{preview.databaseError?<p role="alert" className="admin-error">{preview.databaseError}</p>:<div role="status" className="admin-loading"/>}<Button variant="outline" onClick={()=>void preview.checkDatabaseStatus()}>Retry connection</Button></section>;
  if(enabled&&revision===null)return <section className="admin-panel admin-stack" aria-label="Loading section drafts"><h2>Loading saved {section==='staff'?'Staff':'Announcements'} drafts</h2>{error?<p role="alert" className="admin-error">{error}</p>:<div role="status" className="admin-loading"/>}<Button variant="outline" disabled={busy} onClick={()=>void run('load')}>Retry loading</Button></section>;
  return <Context.Provider value={{...preview,...(enabled?{...data,update,dirty,databaseRevision:revision,databaseBusy:busy}:{}),commitSection,sectionMode:enabled,section,sectionReady:revision!==null,sectionDirty:dirty,sectionRevision:revision,sectionBusy:busy,sectionError:error,sectionMessage:message,sectionUncertain:uncertain,sectionPublicEnabled:publicEnabled,reloadSection:()=>run('load'),saveSection:()=>revision===0?run('update'):Promise.resolve(false),backupSection}}>{children}</Context.Provider>;
}
export function useSectionEditor(){const section=useContext(Context);const preview=usePreview();return section||preview;}
export function useSectionControls(){return useContext(Context);}
