export class ContentError extends Error {
  constructor(status, code, message, fields = {}) { super(message); this.status = status; this.code = code; this.fields = fields; }
}
export const emptySnapshot = () => ({categories: [], staff: [], announcements: [], committees: [], meetings: []});
export const collections = Object.freeze({'staff-categories':'categories',staff:'staff',announcements:'announcements',committees:'committees',meetings:'meetings'});
export const fail = (message, field = '') => { throw new ContentError(400, 'INVALID_INPUT', message, field ? {[field]:message} : {}); };
export function object(value, allowed, field = 'request') {
  if (!value || typeof value !== 'object' || Array.isArray(value)) fail(`${field} must be an object.`, field);
  for (const key of Object.keys(value)) if (!allowed.includes(key)) fail(`Unknown field: ${field}.${key}`, field);
}
const str = (v, field, max = 255, optional = false) => {
  if (v == null && optional) return '';
  if (typeof v !== 'string' || v.length > max || (!optional && !v.trim()) || /[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(v)) fail(`Invalid ${field}.`, field);
  return v.trim();
};
export function identifier(v, field = 'id') {
  if (typeof v !== 'string' || !/^[A-Za-z0-9][A-Za-z0-9_-]{0,159}$/.test(v)) fail(`Invalid ${field}.`,field);
  return v;
}
const integer = (v, field, min = 0, max = 1000000) => {
  if (!Number.isSafeInteger(v) || v < min || v > max) fail(`Invalid ${field}.`,field);
  return v;
};
export function dateOnly(v) {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v) || v < '1900-01-01' || v > '2200-12-31') fail('A valid YYYY-MM-DD date is required.','date');
  const parsed = new Date(v + 'T12:00:00Z');
  if (Number.isNaN(+parsed) || parsed.toISOString().slice(0,10) !== v) fail('Invalid calendar date.','date');
  return v;
}
export function contentUrl(value, field = 'url') {
  const v = str(value,field,2048,true);
  if (!v) return '';
  if (/[\\\s]/.test(v)) fail(`Unsafe ${field}.`,field);
  if (v.startsWith('/') && !v.startsWith('//')) return v;
  try { const u = new URL(v); if (u.protocol === 'https:' && !u.username && !u.password) return v; } catch { /* rejected below */ }
  fail(`${field} must be an HTTPS or root-relative URL.`,field);
}
const status = v => ['draft','published','archived'].includes(v) ? v : fail('Invalid content status.','status');
const editorialKeys = ['status','updated_at','revision'];
const base = r => ({id: identifier(r.id),status: status(r.status ?? 'draft'),updated_at: null});
export function validateRecord(kind, r) {
  const common = ['id',...editorialKeys];
  if (kind === 'categories') {
    object(r,[...common,'name','description','sort_order']);
    return {id:identifier(r.id),name:str(r.name,'name'),description:str(r.description,'description',10000,true),sort_order:integer(r.sort_order,'sort_order')};
  }
  if (kind === 'committees') {
    object(r,[...common,'name','abbreviation','schedule']);
    const abbreviation = str(r.abbreviation,'abbreviation',32);
    if (!/^[A-Za-z0-9-]+$/.test(abbreviation)) fail('Invalid committee abbreviation.');
    return {id:identifier(r.id),name:str(r.name,'name'),abbreviation,schedule:str(r.schedule,'schedule',10000,true)};
  }
  if (kind === 'staff') {
    object(r,[...common,'category_id','sort_order','name','title','bio','email','image','imageAlt','credentials','joinedYear','phoneExt']);
    const email = str(r.email,'email',254,true);
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) fail('Invalid email.','email');
    return {...base(r),category_id:identifier(r.category_id,'category_id'),sort_order:integer(r.sort_order,'sort_order'),name:str(r.name,'name'),title:str(r.title,'title'),bio:str(r.bio,'bio',30000,true),email,image:contentUrl(r.image || '','image'),...(r.imageAlt === undefined ? {} : {imageAlt:str(r.imageAlt,'imageAlt',300,true)}),credentials:str(r.credentials,'credentials',10000,true),...(r.joinedYear == null ? {} : {joinedYear:integer(r.joinedYear,'joinedYear',1900,2200)}),phoneExt:str(r.phoneExt,'phoneExt',32,true)};
  }
  if (kind === 'announcements') {
    object(r,[...common,'title','description','date','category','link','pinned']);
    if (!['news','event','announcement','achievement'].includes(r.category)) fail('Invalid announcement category.','category');
    if (r.pinned !== undefined && typeof r.pinned !== 'boolean') fail('Pinned must be boolean.','pinned');
    return {...base(r),title:str(r.title,'title'),description:str(r.description,'description',30000),date:dateOnly(r.date),category:r.category,link:contentUrl(r.link || '','link'),pinned:r.pinned ?? false};
  }
  if (kind === 'documents') {
    object(r,[...common,'type','title','part','sort_order','url','original_filename','size_bytes','upload_state','version','verification_state']);
    if (!['agenda','minutes','packet'].includes(r.type)) fail('Invalid document type.','type');
    if (r.part != null && r.type !== 'packet') fail('Only packet documents can have a part number.','part');
    if (!['existing_link','not_uploaded'].includes(r.upload_state)) fail('Invalid document upload state.');
    const url = contentUrl(r.url || '');
    if (r.upload_state === 'not_uploaded' && url) fail('A selected file cannot claim a hosted URL.');
    return {...base(r),type:r.type,title:str(r.title,'title'),part:r.part == null ? null : integer(r.part,'part',1),sort_order:integer(r.sort_order,'sort_order'),url,original_filename:r.original_filename == null ? null : str(r.original_filename,'original_filename',255,true),size_bytes:r.size_bytes == null ? null : integer(r.size_bytes,'size_bytes',1,1024*1024*1024),upload_state:r.upload_state,version:integer(r.version || 1,'version',1),verification_state:'unverified'};
  }
  if (kind === 'meetings') {
    object(r,[...common,'committee_id','date','note','documents']);
    if (!Array.isArray(r.documents) || r.documents.length > 100) fail('A meeting supports at most 100 attachments.');
    return {...base(r),committee_id:identifier(r.committee_id,'committee_id'),date:dateOnly(r.date),note:str(r.note,'note',10000,true),documents:r.documents.map(d => validateRecord('documents',d))};
  }
  fail('Unknown collection.');
}
const fileIdentity = d => JSON.stringify([d.url,d.original_filename,d.size_bytes,d.upload_state]);
export function validateSnapshot(raw, previous = null) {
  object(raw,['categories','staff','announcements','committees','meetings','revision','schema_version','exported_at','mode'],'data');
  const out = emptySnapshot();
  const allDocs = new Set();
  for (const key of Object.keys(out)) {
    if (!Array.isArray(raw[key]) || raw[key].length > 5000) fail(`Invalid ${key} list.`);
    out[key] = raw[key].map(r => validateRecord(key,r));
    if (new Set(out[key].map(r => r.id)).size !== out[key].length) fail(`Duplicate identifiers in ${key}.`);
    if (previous && previous[key].some(old => !out[key].some(r => r.id === old.id))) fail(`Permanent deletion is disabled; archive records in ${key} instead.`);
  }
  if (new Set(out.committees.map(c => c.abbreviation.toLowerCase())).size !== out.committees.length) fail('Duplicate committee abbreviation.');
  const identities = new Set();
  for (const s of out.staff) if (!out.categories.some(c => c.id === s.category_id)) fail('Unknown staff category.','category_id');
  for (const m of out.meetings) {
    if (!out.committees.some(c => c.id === m.committee_id)) fail('Unknown committee.','committee_id');
    const identity = JSON.stringify([m.committee_id,m.date,m.note.trim().toLowerCase()]);
    if (m.status !== 'archived' && identities.has(identity)) fail('Duplicate active committee/date/note meeting.');
    if (m.status !== 'archived') identities.add(identity);
    for (const d of m.documents) {
      if (allDocs.has(d.id)) fail('Duplicate document identifier.');
      allDocs.add(d.id);
      const oldMeeting = previous?.meetings.find(old => old.id === m.id);
      const old = oldMeeting?.documents.find(old => old.id === d.id);
      const moved = previous?.meetings.some(other => other.id !== m.id && other.documents.some(doc => doc.id === d.id));
      if (moved) fail('Moving an existing attachment between meetings is not supported.');
      d.version = old ? old.version + (fileIdentity(old) !== fileIdentity(d) ? 1 : 0) : 1;
      d.verification_state = old && fileIdentity(old) === fileIdentity(d) ? (old.verification_state || 'unverified') : 'unverified';
    }
    const old = previous?.meetings.find(old => old.id === m.id);
    if (old?.documents.some(d => !m.documents.some(next => next.id === d.id))) fail('Archive attachments instead of deleting them.');
  }
  return out;
}
/** These are existing-link review attestations, not upload/file-content verification. */
export function assertPublishable(data, env = {}) {
  const allowedHosts = new Set((env.DOCUMENT_ALLOWED_HOSTS || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean));
  if (env.APP_ORIGIN) { try { allowedHosts.add(new URL(env.APP_ORIGIN).host.toLowerCase()); } catch {} }
  for (const meeting of data.meetings.filter(m => m.status !== 'archived')) {
    for (const d of meeting.documents.filter(d => d.status !== 'archived')) {
      if (!d.url || d.upload_state !== 'existing_link' || d.verification_state !== 'reviewed_existing_link') throw new ContentError(409,'DOCUMENT_REVIEW_REQUIRED','Every active attachment needs an explicit existing-link review before publishing.',{document_id:d.id});
      if (d.url.startsWith('/')) { if (!d.url.startsWith('/docs/') || /(?:%2e|%2f|%5c|\.\.)/i.test(d.url)) fail('Published local documents must use a safe /docs/ path.'); }
      else if (!allowedHosts.has(new URL(d.url).host.toLowerCase())) fail('Document host is not approved in DOCUMENT_ALLOWED_HOSTS.');
    }
  }
}
export function publicSnapshot(input) {
  const clean = validateSnapshot(input);
  // validateSnapshot deliberately removes client-asserted verification, actors, revisions and timestamps.
  const categories = clean.categories.map(({id,name,description,sort_order}) => ({id,name,description,sort_order}));
  const committees = clean.committees.map(({id,name,abbreviation,schedule}) => ({id,name,abbreviation,schedule}));
  return {
    categories, committees,
    staff:clean.staff.filter(s => s.status === 'published').map(({status,updated_at,...s}) => s),
    announcements:clean.announcements.filter(n => n.status === 'published').map(({status,updated_at,...n}) => n),
    meetings:clean.meetings.filter(m => m.status === 'published').map(({status,updated_at,documents,...m}) => ({...m,documents:documents.filter(d => d.status === 'published' && d.upload_state === 'existing_link' && d.url).map(({id,type,title,part,sort_order,url}) => ({id,type,title,part,sort_order,url}))})),
  };
}
export function markPublished(data) {
  const next = structuredClone(data);
  for (const key of ['staff','announcements','meetings']) for (const r of next[key]) {
    if (r.status !== 'archived') r.status = 'published';
    if (key === 'meetings') for (const d of r.documents) if (d.status !== 'archived') d.status = 'published';
  }
  return next;
}
export function stamp(data, revision) {
  const now = new Date().toISOString();
  return {...data,revision,...Object.fromEntries(Object.keys(emptySnapshot()).map(k => [k,data[k].map(r => ({...r,revision,updated_at:now,...(k === 'meetings' ? {documents:r.documents.map(d => ({...d,revision,updated_at:now}))} : {})}))]))};
}
