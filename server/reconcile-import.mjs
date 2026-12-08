import { ContentError } from './content-model.mjs';
/** Export-only proposal; never alters bundled sources, URLs or runtime public content. */
export function reconcileMeetings(input) {
  const data=structuredClone(input), groups=new Map(), merged=[];
  for(const meeting of data.meetings){
    const key=JSON.stringify([meeting.committee_id,meeting.date,meeting.note.trim().toLowerCase()]);
    const existing=groups.get(key);
    if(!existing){groups.set(key,meeting);continue;}
    if(existing.status!==meeting.status)throw new ContentError(409,'RECONCILIATION_REQUIRED','Meeting statuses conflict; reconcile this source manually.');
    // Preserve EVERY attachment and its original legacy identifier. Do not guess at deduplication.
    existing.documents.push(...meeting.documents);
    existing.documents.forEach((d,index)=>{d.sort_order=index;});
    merged.push({source_meeting_id:meeting.id,target_meeting_id:existing.id,committee_id:meeting.committee_id,date:meeting.date,retained_document_ids:meeting.documents.map(d=>d.id)});
  }
  data.meetings=[...groups.values()];
  return {data,review:{requires_acknowledgement:merged.length>0,policy:'Merge identical committee/date/normalized-note identities; retain all original attachments and identifiers. No link is verified.',merged_meetings:merged}};
}
