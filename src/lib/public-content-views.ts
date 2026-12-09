import type { ContentData, PublicContentData } from './content-api';
import { committees as bundledCommittees, type Committee } from '../data/meeting-documents';
import type { ArchivedYear } from '../data/archived-meetings';
import { displayDate } from '../admin/data/validation';
const yearStart = (date: string) => Number(date.slice(0,4)) - (Number(date.slice(5,7)) < 7 ? 1 : 0);
/** Pure mapping of the server's published projection. Never receives private admin drafts. */
export function databasePublicViews(data: PublicContentData | ContentData, now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-US', {timeZone:'America/Los_Angeles',year:'numeric',month:'numeric'}).formatToParts(now);
  const year = Number(parts.find(p=>p.type==='year')!.value), month = Number(parts.find(p=>p.type==='month')!.value);
  const start = year - (month < 7 ? 1 : 0);
  const groups = [...data.categories].sort((a,b)=>a.sort_order-b.sort_order).map(category=>({
    ...category,
    members:data.staff
      .filter(s =>
        s.category_id === category.id &&
        (!("status" in s) || s.status === "published")
      )
      .sort((a, b) => a.sort_order - b.sort_order),
  }));
  const forYear = (year: number): Committee[] => data.committees.map(c=>({
    name:c.name,abbrev:c.abbreviation,schedule:c.schedule,
    color:bundledCommittees.find(b=>b.abbrev.toLowerCase()===c.abbreviation.toLowerCase())?.color || 'bg-oak-blue',
    meetings:data.meetings.filter(m=>m.committee_id===c.id && yearStart(m.date)===year)
      .sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id)).map(m=>({
        date:displayDate(m.date),note:m.note,
        documents:[...m.documents].sort((a,b)=>a.sort_order-b.sort_order).map(d=>({
          id:d.id,url:d.url,label:d.part?`${d.title} · Part ${d.part}`:d.title,type:d.type,
        })),
      })),
  }));
  const archives: ArchivedYear[] = [...new Set(data.meetings.map(m=>yearStart(m.date)))].filter(y=>y!==start)
    .sort((a,b)=>b-a).map(y=>({
      year:`${y}/${y+1}`,
      committees:forYear(y).map(c=>({name:c.name,abbrev:c.abbrev,meetings:c.meetings.map(m=>({
        date:m.date,note:m.note,
        agendaUrls:m.documents?.filter(d=>d.type==='agenda').map(d=>({url:d.url,label:d.label})),
        minutesUrls:m.documents?.filter(d=>d.type==='minutes').map(d=>({url:d.url,label:d.label})),
        packetUrls:m.documents?.filter(d=>d.type==='packet').map(d=>({url:d.url,label:d.label})),
      }))})),
    }));
  return {staffData:groups,announcements:data.announcements,committees:forYear(start),archivedYears:archives,
    currentFiscalYear:{label:`${start}–${start+1}`,period:`July 1, ${start} – June 30, ${start+1}`}};
}
