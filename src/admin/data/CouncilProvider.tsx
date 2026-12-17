import {createContext,useContext,useEffect,useRef,useState,type ReactNode} from 'react';
import {emptyGovernance,type GovernanceData} from '../../data/governance-membership';
import {contentRequest} from '../../lib/content-api';
import {downloadBlob} from '../../lib/download';
import {usePreview} from './PreviewProvider';
import {councilAccess,requestCouncil,type CouncilOperation} from './council-workspace';
import {previewCouncilImport} from './council-import';
import {assertCouncilSnapshot} from './council-workspace';
import {requestLiveCouncilUpdate} from './council-live';
interface CouncilContext {
  data:GovernanceData; revision:number|null; dirty:boolean; busy:boolean; enabled:boolean;
  mode:'live'|'bulk'; liveEnabled:boolean; loadLive:(discardConfirmed?:boolean)=>Promise<boolean>;
  updateRole:(next:GovernanceData,positionId:string)=>Promise<boolean>;
  editorPending:boolean; setEditorPending:(value:boolean)=>void;
  error:string; message:string; setData:(value:GovernanceData)=>void; stageImport:(text:string)=>boolean;
  load:(discardConfirmed?:boolean)=>Promise<boolean>; save:()=>Promise<boolean>; publish:()=>Promise<boolean>; backup:()=>void;
}
const Context=createContext<CouncilContext|null>(null);
export function CouncilProvider({children}:{children:ReactNode}) {
  const preview=usePreview();
  const [data,set]=useState<GovernanceData>(emptyGovernance),[revision,setRevision]=useState<number|null>(null);
  const [dirty,setDirty]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState(''),[message,setMessage]=useState('');
  const [editorPending,setEditorPending]=useState(false);
  const [mode,setMode]=useState<'live'|'bulk'>('live');
  const liveEnabled=councilAccess(preview.databaseStatus)&&preview.databaseStatus?.public_councils_enabled===true;
  const running=useRef(false), enabled=councilAccess(preview.databaseStatus);
  useEffect(()=>{
    if(!dirty&&!editorPending)return;
    const warn=(event:BeforeUnloadEvent)=>{event.preventDefault();event.returnValue='';};
    window.addEventListener('beforeunload',warn);return()=>window.removeEventListener('beforeunload',warn);
  },[dirty,editorPending]);
  const setData=(value:GovernanceData)=>{
    if(running.current||!enabled||revision===null||mode!=='bulk'){setError('Session draft editing is available only in Bulk roster tools.');return;}
    set(structuredClone(value));setDirty(true);setMessage('Session edits only. Save drafts to keep them; publication is separate.');
  };
  const stageImport=(text:string)=>{
    try{
      if(mode!=='bulk')throw new Error('Open Bulk roster tools before staging a roster import.');
      const inspected=previewCouncilImport(text,{data,revision,dirty,enabled,busy:running.current});
      set(inspected.data);setDirty(true);setError('');
      setMessage('Prepared roster staged as unsaved council drafts. No request was sent. Review the records, then Save council drafts. Publishing is separate.');
      return true;
    }catch(e){setError(e instanceof Error?e.message:'The prepared roster was not staged.');return false;}
  };
  const backup=()=>downloadBlob(new Blob([JSON.stringify({schema_version:2,scope:'council-session-backup',exported_at:new Date().toISOString(),loaded:revision!==null,dirty,revision,...data},null,2)],{type:'application/json'}),'blue-oak-council-session-backup.json');
  async function run(operation:CouncilOperation,discardConfirmed=false) {
    if(running.current)return false;
    if(editorPending){setError('Finish or cancel the open role editor or import review before a council operation.');return false;}
    running.current=true;setBusy(true);setError('');setMessage('');
    try {
      if(operation!=='load'&&mode!=='bulk')throw new Error('Use Save and update website for routine edits. Draft publication belongs to Bulk roster tools.');
      const next=await requestCouncil(operation,{data,revision,dirty},preview.databaseStatus,contentRequest,discardConfirmed);
      setMode('bulk');
      set({people:next.people,positions:next.positions,appointments:next.appointments});setRevision(next.revision);setDirty(false);
      setMessage(operation==='load'?'Saved council drafts loaded. No public content changed.':operation==='save'?'Council drafts saved. No public content changed.':'Saved council snapshot published in the database. Public roster integration and source cutover are separate approvals.');
      return true;
    } catch(e) {
      setError((e instanceof Error?e.message:'Council request failed.')+' Your session edits were kept. On conflicts or uncertain writes, download a backup before an explicit reload.');return false;
    } finally {running.current=false;setBusy(false);}
  }
  async function loadLive(discardConfirmed=false){
    if(running.current||editorPending)return false;
    if(dirty&&!discardConfirmed){setError('Back up and confirm before replacing unsaved bulk edits.');return false;}
    running.current=true;setBusy(true);setError('');setMessage('');
    try{
      if(!enabled)throw new Error('Council editing is not available.');
      const response=await contentRequest<{data:unknown}>('/api/admin/governance/live');
      const next=assertCouncilSnapshot(response.data);
      set({people:next.people,positions:next.positions,appointments:next.appointments});setRevision(next.revision);setDirty(false);setMode('live');
      return true;
    }catch(e){setError((e instanceof Error?e.message:'The current roster could not be loaded.')+' Existing session data was kept.');return false;}
    finally{running.current=false;setBusy(false);}
  }
  async function updateRole(nextData:GovernanceData,positionId:string){
    if(running.current||mode!=='live')return false;
    running.current=true;setBusy(true);setError('');setMessage('');
    try{
      const next=await requestLiveCouncilUpdate({data,revision,dirty},nextData,positionId,preview.databaseStatus,contentRequest);
      set({people:next.people,positions:next.positions,appointments:next.appointments});setRevision(next.revision);setDirty(false);
      setMessage('Council role saved and the public website updated. Other roles and pending bulk drafts were not published.');return true;
    }catch(e){setError((e instanceof Error?e.message:'The update could not be confirmed.')+' Your form entries were kept. If the result is uncertain, back up the edit and reload before retrying.');return false;}
    finally{running.current=false;setBusy(false);}
  }
  return <Context.Provider value={{data,revision,dirty,busy,enabled,mode,liveEnabled,loadLive,updateRole,editorPending,setEditorPending,error,message,setData,stageImport,load:(confirmed=false)=>run('load',confirmed),save:()=>run('save'),publish:()=>run('publish'),backup}}>{children}</Context.Provider>;
}
export function useCouncil(){const value=useContext(Context);if(!value)throw new Error('CouncilProvider is required.');return value;}
