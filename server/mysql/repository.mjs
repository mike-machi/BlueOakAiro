import { createHash, randomUUID } from 'node:crypto';
import { createMysqlPool } from './connection.mjs';
import { createGovernanceRepository } from './governance-repository.mjs';
import { createSectionRepository } from './section-repository.mjs';
import { managedPhotoId, photoUrl } from '../photos.mjs';
import { ContentError, emptySnapshot, validateSnapshot, assertPublishable, markPublished, stamp } from '../content-model.mjs';
const clone = value => structuredClone(value);
const decode = value => typeof value === 'string' ? JSON.parse(value) : value;
const tables = Object.freeze({categories:'staff_categories',staff:'staff_members',announcements:'announcements',committees:'committees',meetings:'meetings',documents:'documents'});
const conflict = () => { throw new ContentError(409,'REVISION_CONFLICT','The database workspace changed. Back up your local work, then reload database drafts before saving.'); };

export function createMysqlRepository(env = process.env, injectedPool) {
  let pool = injectedPool;
  const getPool = () => pool ||= createMysqlPool(env);
  // Constructing the repository never acquires a connection or reads new tables.
  const councilsEnabled = env.COUNCIL_MEMBERSHIP_ENABLED === 'true';
  const photosEnabled = env.PHOTO_UPLOADS_ENABLED === 'true';
  const requirePhotos = () => {
    if (!photosEnabled) throw new ContentError(503, 'PHOTO_UPLOADS_DISABLED', 'Photo storage remains disabled until migrations, capacity and backup checks are approved.');
  };
  const councilMethods = Object.fromEntries(Object.entries(createGovernanceRepository(getPool)).map(([name, method]) => [name, async (...args) => {
    if (!councilsEnabled) throw new ContentError(503, 'COUNCIL_MEMBERSHIP_DISABLED', 'Council membership remains disabled until its schema and activation checks are approved.');
    return method(...args);
  }]));
  async function state(connection, lock = false) {
    const [rows] = await connection.execute(`SELECT revision,draft_revision_id,published_revision_id,import_sha256 FROM content_state WHERE id=1${lock ? ' FOR UPDATE' : ''}`);
    if (!rows.length) throw new ContentError(503,'SCHEMA_NOT_READY','Apply the shipped MySQL migrations before using database content.');
    const s = rows[0];
    const read = async id => {
      if (!id) return emptySnapshot();
      const [result] = await connection.execute('SELECT snapshot_json FROM content_revisions WHERE id=?',[id]);
      if (!result.length) throw new ContentError(503,'SCHEMA_NOT_READY','A content revision is unavailable. Restore the database before proceeding.');
      return decode(result[0].snapshot_json);
    };
    return {...s, draft:await read(s.draft_revision_id), published:await read(s.published_revision_id)};
  }
  async function readSnapshot(publicOnly = false) {
    const c = await getPool().getConnection();
    try {
      // One consistent snapshot, including pointers and revision payloads.
      await c.beginTransaction();
      const s = await state(c);
      if (publicOnly && !s.published_revision_id) throw new ContentError(503,'CONTENT_NOT_PUBLISHED','Database content has not been published. Keep CONTENT_SOURCE=bundled until cutover is approved.');
      const data = {...clone(publicOnly ? s.published : s.draft),revision:Number(s.revision)};
      await c.commit();
      return data;
    } catch (e) { await c.rollback().catch(()=>{}); throw e; }
    finally { c.release(); }
  }
  /** Relational draft tables mirror the current revision. Published reads use the immutable publication pointer. */
  async function persist(c, data, revision, actorId) {
    const maps = {};
    for (const [key,table] of Object.entries(tables)) {
      const [rows] = await c.execute(`SELECT id,legacy_key FROM ${table}`);
      maps[key] = {byId:new Map(rows.map(r=>[String(r.id),r])),byLegacy:new Map(rows.map(r=>[r.legacy_key,r])),aliases:new Map(),claimed:new Set()};
    }
    async function upsert(key, record, columns) {
      const table = tables[key];
      const map = maps[key];
      const old = map.byId.get(record.id) || map.byLegacy.get(record.id);
      const legacy = old?.legacy_key || record.id || randomUUID();
      const names = ['legacy_key',...Object.keys(columns)];
      const values = [legacy,...Object.values(columns)].map(v=>v === undefined ? null : v);
      await c.execute(`INSERT INTO ${table} (${names.join(',')}) VALUES (${names.map(()=>'?').join(',')}) ON DUPLICATE KEY UPDATE ${Object.keys(columns).map(k=>`${k}=?`).join(',')}`,[...values,...Object.values(columns).map(v=>v === undefined ? null : v)]);
      const [rows] = await c.execute(`SELECT id FROM ${table} WHERE legacy_key=?`,[legacy]);
      if (!rows.length) throw new ContentError(409,'IDENTIFIER_CONFLICT','The record conflicts with an existing unique key. Reload database drafts.');
      const id = String(rows[0].id);
      if (map.claimed.has(id)) throw new ContentError(409,'ID_ALIAS_CONFLICT','Two input identifiers resolve to the same database record. Reconcile the legacy identifier before saving.');
      map.claimed.add(id);
      map.aliases.set(record.id,id);
      return id;
    }
    for (const r of data.categories) await upsert('categories',r,{name:r.name,description:r.description || null,sort_order:r.sort_order});
    for (const r of data.committees) await upsert('committees',r,{name:r.name,abbreviation:r.abbreviation,schedule:r.schedule});
    for (const r of data.staff) {
      r.category_id = maps.categories.aliases.get(r.category_id);
      r.id = await upsert('staff',r,{category_id:Number(r.category_id),name:r.name,title:r.title,bio:r.bio || null,email:r.email || null,image_reference:r.image || null,credentials:r.credentials || null,joined_year:r.joinedYear || null,phone_ext:r.phoneExt || null,sort_order:r.sort_order,status:r.status,revision});
    }
    for (const r of data.announcements) r.id = await upsert('announcements',r,{title:r.title,description:r.description,posting_date:r.date,category:r.category,link:r.link || null,pinned:r.pinned,status:r.status,revision});
    // Clear active identities within this locked transaction so legitimate coordinated changes can swap keys.
    await c.execute('UPDATE meetings SET active_identity=NULL');
    for (const r of data.meetings) {
      r.committee_id = maps.committees.aliases.get(r.committee_id);
      r.id = await upsert('meetings',r,{committee_id:Number(r.committee_id),meeting_date:r.date,note:r.note,active_identity:r.status === 'archived' ? null : createHash('sha256').update(JSON.stringify([r.committee_id,r.date,r.note.trim().toLowerCase()])).digest('hex'),status:r.status,revision});
      for (const d of r.documents) {
        d.id = await upsert('documents',d,{meeting_id:Number(r.id),type:d.type,title:d.title,packet_part:d.part,sort_order:d.sort_order,status:d.status,revision});
        const [versions] = await c.execute('SELECT id,external_reference,original_filename,size_bytes FROM document_versions WHERE document_id=? AND version_number=?',[Number(d.id),d.version]);
        let versionId = versions[0]?.id;
        if (!versionId) {
          const [result] = await c.execute('INSERT INTO document_versions (document_id,version_number,external_reference,original_filename,size_bytes,verification_state,uploaded_by) VALUES (?,?,?,?,?,?,?)',[Number(d.id),d.version,d.url,d.original_filename,d.size_bytes,d.upload_state === 'not_uploaded' ? 'not_uploaded' : 'unverified',actorId]);
          versionId = result.insertId;
        } else {
          const v = versions[0];
          if (v.external_reference !== d.url || (v.original_filename || null) !== d.original_filename || (v.size_bytes == null ? null : Number(v.size_bytes)) !== d.size_bytes) throw new ContentError(409,'IMMUTABLE_VERSION','Document version content cannot be overwritten. Save the replacement as a new version.');
        }
        await c.execute('UPDATE documents SET current_version_id=? WHERE id=? AND meeting_id=?',[versionId,Number(d.id),Number(r.id)]);
      }
    }
    for (const r of data.categories) r.id = maps.categories.aliases.get(r.id);
    for (const r of data.committees) r.id = maps.committees.aliases.get(r.id);
    return stamp(data,revision);
  }
  async function write({expectedRevision,actorId,action,transform, publish=false, importHash=null, metadataOnly=false}) {
    if (!actorId || typeof actorId !== 'string' || actorId.length > 160) throw new ContentError(403,'ACTOR_REQUIRED','A verified administrator identity is required.');
    const c = await getPool().getConnection();
    try {
      await c.beginTransaction();
      const s = await state(c,true);
      if (importHash && s.import_sha256 === importHash) { await c.commit(); return {...s.draft,revision:Number(s.revision),import_unchanged:true}; }
      if (importHash && (s.revision !== 0 || s.import_sha256)) throw new ContentError(409,'IMPORT_NOT_EMPTY','Imports are allowed only into an empty workspace. Reconcile changes through authenticated draft editing.');
      if (Number(s.revision) !== expectedRevision) conflict();
      if (importHash) for (const table of [...Object.values(tables),'document_versions']) {
        const [existing] = await c.execute(`SELECT id FROM ${table} LIMIT 1`);
        if (existing.length) throw new ContentError(409,'IMPORT_NOT_EMPTY','Initial import requires empty content tables, not only an empty revision ledger.');
      }
      let next = await transform(clone(s.draft),clone(s.published));
      // Ordinary legacy saves must never query photo_assets before its migration exists.
      const selectedPhotos = new Set();
      for (const record of next.staff) {
        const id = managedPhotoId(record.image);
        if (!id) continue;
        if (!photosEnabled) {
          const previous = s.draft.staff.find(old => old.id === record.id);
          if (!previous || previous.image !== record.image) requirePhotos();
        } else selectedPhotos.add(id);
      }
      for (const id of selectedPhotos) {
        const [photos] = await c.execute('SELECT id FROM photo_assets WHERE id=?', [id]);
        if (!photos.length) throw new ContentError(400, 'PHOTO_NOT_FOUND', 'A selected photo is missing. Upload it again before saving.');
      }
      if (publish) { assertPublishable(next,env); next = markPublished(next); }
      const revision = Number(s.revision) + 1;
      // Link-review attestations change only immutable revision metadata, not relational file/content rows.
      next = metadataOnly ? stamp(next,revision) : await persist(c,next,revision,actorId);
      const [insert] = await c.execute('INSERT INTO content_revisions (workspace_revision,action,snapshot_json,actor_id) VALUES (?,?,?,?)',[revision,action,JSON.stringify(next),actorId]);
      await c.execute(`UPDATE content_state SET revision=?,draft_revision_id=?${publish ? ',published_revision_id=?' : ''}${importHash ? ',import_sha256=?' : ''} WHERE id=1`,[revision,insert.insertId,...(publish ? [insert.insertId] : []),...(importHash ? [importHash] : [])]);
      await c.execute('INSERT INTO activity_log (actor_id,action,entity_type,entity_id,revision,summary_json) VALUES (?,?,?,?,?,?)',[actorId,action,'workspace','1',revision,JSON.stringify(Object.fromEntries(Object.keys(emptySnapshot()).map(key=>[key,next[key].length])))]);
      await c.commit();
      return next;
    } catch (e) { await c.rollback().catch(()=>{}); throw e; }
    finally { c.release(); }
  }
  const asDraft = data => {
    for (const key of ['staff','announcements','meetings']) for (const r of data[key]) {
      if (r.status !== 'archived') r.status='draft';
      if (key === 'meetings') for (const d of r.documents) if (d.status !== 'archived') d.status='draft';
    }
    return data;
  };
  return {
    getPool,
    ...councilMethods,
    ...createSectionRepository(getPool),
    /** Immutable assets live outside snapshots; uploading never changes workspace/publication pointers. */
    async savePhoto(photo, { actorId }) {
      requirePhotos();
      if (!actorId || typeof actorId !== 'string' || actorId.length > 160) throw new ContentError(403, 'ACTOR_REQUIRED', 'A verified administrator identity is required.');
      const c = await getPool().getConnection();
      try {
        await c.beginTransaction();
        const s = await state(c, true);
        const [limits] = await c.execute('SELECT @@max_allowed_packet AS max_packet');
        const required = Buffer.byteLength(photo.data_url, 'utf8') * 2 + 65536;
        if (!Number.isSafeInteger(Number(limits[0]?.max_packet)) || Number(limits[0].max_packet) < required) throw new ContentError(503, 'PHOTO_DATABASE_LIMIT', 'The database packet limit is too small for this photo. The site administrator must verify database capacity before uploads are enabled.');
        const id = randomUUID();
        await c.execute('INSERT INTO photo_assets (id,content_type,data_url,size_bytes,width,height,sha256,uploaded_by) VALUES (?,?,?,?,?,?,?,?)', [id, photo.content_type, photo.data_url, photo.size_bytes, photo.width, photo.height, photo.sha256, actorId]);
        await c.execute('INSERT INTO activity_log (actor_id,action,entity_type,entity_id,revision,summary_json) VALUES (?,?,?,?,?,?)', [actorId, 'photo_upload', 'photo', id, Number(s.revision), JSON.stringify({size_bytes:photo.size_bytes,width:photo.width,height:photo.height})]);
        await c.commit();
        return {id, url:photoUrl(id), width:photo.width, height:photo.height, size_bytes:photo.size_bytes};
      } catch (e) { await c.rollback().catch(()=>{}); throw e; }
      finally { c.release(); }
    },
    async getPhoto(id) {
      requirePhotos();
      const c = await getPool().getConnection();
      try {
        const [rows] = await c.execute('SELECT content_type,data_url,size_bytes,width,height FROM photo_assets WHERE id=?', [id]);
        if (!rows.length) throw new ContentError(404, 'PHOTO_NOT_FOUND', 'Photo not found.');
        return rows[0];
      } finally { c.release(); }
    },
    readDraft:()=>readSnapshot(false),
    readPublic:()=>readSnapshot(true),
    saveDraft:(raw,{expectedRevision,actorId})=>write({expectedRevision,actorId,action:'save_draft',transform:old=>asDraft(validateSnapshot(raw,old))}),
    publish:({expectedRevision,actorId})=>write({expectedRevision,actorId,action:'publish',publish:true,transform:old=>old}),
    reviewLink:(id,url,{expectedRevision,actorId})=>write({expectedRevision,actorId,action:'review_link',metadataOnly:true,transform:old=>{
      const d=old.meetings.flatMap(m=>m.documents).find(d=>d.id === id);
      if (!d) throw new ContentError(404,'NOT_FOUND','Attachment not found.');
      if (d.upload_state !== 'existing_link' || !d.url || d.url !== url) throw new ContentError(409,'LINK_CHANGED','Review the exact current existing link before approving it.');
      d.verification_state='reviewed_existing_link';
      return old;
    }}),
    importSnapshot:(raw,{actorId})=>{
      const normalized=asDraft(validateSnapshot(raw));
      const importHash=createHash('sha256').update(JSON.stringify(normalized)).digest('hex');
      return write({expectedRevision:0,actorId,action:'import_draft',importHash,transform:()=>normalized});
    },
    async check() {
      const c=await getPool().getConnection();
      try { const [rows]=await c.execute('SELECT VERSION() AS version,DATABASE() AS database_name'); const s=await state(c); return {version:rows[0].version,database:rows[0].database_name,revision:Number(s.revision),published:Boolean(s.published_revision_id)}; }
      finally { c.release(); }
    },
    close:async()=>{ if(pool) await pool.end(); },
  };
}
