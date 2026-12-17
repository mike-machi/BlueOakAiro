import { useState } from 'react';
import { Download } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { contentRequest, readContentStatus } from '../../lib/content-api';
import { downloadBlob } from '../../lib/download';
import type { ManagedArea } from '../data/overview-data';
const sections = [{key:'council' as const,label:'Council Membership'}, {key:'staff' as const,label:'Faculty & Staff'}, {key:'announcements' as const,label:'Announcements'}];
export default function SavedSectionBackups(){
  const [busy,setBusy]=useState<ManagedArea|null>(null), [error,setError]=useState('');
  async function backup(area:ManagedArea){
    if(busy)return;
    setBusy(area);setError('');
    try{
      const status=await readContentStatus();
      const enabled=area==='council'?status.authentication_configured&&status.council_membership_enabled!==false:status[area==='staff'?'staff_content_enabled':'announcements_content_enabled']===true;
      if(!enabled)throw new Error('Private MySQL access for this section is not enabled on this host.');
      const path=area==='council'?'/api/admin/governance/snapshot':`/api/admin/sections/${area}/snapshot`;
      const {data}=await contentRequest<{data:Record<string,unknown>}>(path);
      const keys=area==='council'?['people','positions','appointments']:area==='staff'?['categories','staff']:['announcements'];
      if(!data||!Number.isSafeInteger(data.revision)||!keys.every(key=>Array.isArray(data[key])))throw new Error('The section returned invalid data. No backup was downloaded.');
      downloadBlob(new Blob([JSON.stringify({schema_version:1,scope:area,source:'mysql',exported_at:new Date().toISOString(),kind:'saved-draft-export',data},null,2)],{type:'application/json'}),`blue-oak-${area}-saved-drafts-${new Date().toISOString().slice(0,10)}.json`);
    }catch(e){setError(e instanceof Error?e.message:'The saved drafts could not be downloaded.');}
    finally{setBusy(null);}
  }
  return <section className="admin-panel admin-stack" aria-labelledby="saved-backups-heading" aria-busy={busy!==null}>
    <h2 id="saved-backups-heading">Download saved MySQL drafts</h2>
    <p>Each download reads the latest saved drafts from its private section API. You do not need to load an editor first. Unsaved forms are not included; finish saving them before downloading.</p>
    <div className="admin-row admin-wrap">{sections.map(section=><Button key={section.key} variant="outline" disabled={busy!==null} onClick={()=>void backup(section.key)}><Download size={16}/>{busy===section.key?'Preparing…':section.label}</Button>)}</div>
    {error&&<p className="admin-error" role="alert">{error}</p>}
    <p className="admin-help">These are draft exports, not a complete database backup or an automatic restore package. They do not include published snapshots, audit history, photo bytes or PDF files. Keep a separate restorable MySQL backup and copies of uploaded files before any migration.</p>
  </section>;
}
