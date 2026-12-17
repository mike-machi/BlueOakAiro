import { ContentError } from '../content-model.mjs';
import { createLiveSections } from './section-live.mjs';
import { emptySection, keysFor, validateSection, sectionStatus, publicSection } from '../section-model.mjs';
import { managedPhotoId } from '../photos.mjs';
const decode = value => typeof value === 'string' ? JSON.parse(value) : value;
/** Section JSON revisions are authoritative; legacy workspace tables are intentionally never updated. */
export function createSectionRepository(getPool) {
  async function state(c, section, lock = false) {
    keysFor(section);
    const [rows] = await c.execute(`SELECT revision,draft_revision_id,published_revision_id FROM content_section_state WHERE section=?${lock ? ' FOR UPDATE' : ''}`, [section]);
    if (!rows.length) throw new ContentError(503, 'SECTION_SCHEMA_REQUIRED', 'Apply the reviewed section migration before enabling section editing.');
    return rows[0];
  }
  async function payload(c, section, id) {
    if (!id) return emptySection(section);
    const [rows] = await c.execute('SELECT snapshot_json FROM content_section_revisions WHERE id=? AND section=?', [id, section]);
    if (!rows.length) throw new ContentError(503, 'SECTION_REVISION_MISSING', 'A saved section revision is missing. Restore the database before proceeding.');
    return validateSection(section, decode(rows[0].snapshot_json));
  }
  async function read(section, published) {
    keysFor(section);
    const c = await getPool().getConnection();
    try {
      await c.beginTransaction();
      const s = await state(c, section);
      if (published && !s.published_revision_id) throw new ContentError(503, 'SECTION_NOT_PUBLISHED', 'This section has not been published. Keep its public source disabled until publication is reviewed.');
      const data = await payload(c, section, published ? s.published_revision_id : s.draft_revision_id);
      await c.commit();
      return published ? publicSection(section, data) : { ...data, revision: Number(s.revision) };
    } catch (error) { await c.rollback().catch(() => {}); throw error; }
    finally { c.release(); }
  }
  async function write(section, raw, { expectedRevision, actorId }, publishing) {
    keysFor(section);
    if (typeof actorId !== 'string' || !actorId.trim() || actorId.length > 160) throw new ContentError(403, 'ACTOR_REQUIRED', 'A verified administrator identity is required.');
    if (!Number.isSafeInteger(expectedRevision) || expectedRevision < 0) throw new ContentError(400, 'REVISION_REQUIRED', 'Send the saved section revision.');
    const c = await getPool().getConnection();
    try {
      await c.beginTransaction();
      const s = await state(c, section, true);
      if (Number(s.revision) !== expectedRevision) throw new ContentError(409, 'SECTION_REVISION_CONFLICT', 'This section changed. Back up your edit, then reload before saving or publishing.');
      if (publishing && !s.draft_revision_id) throw new ContentError(409, 'SECTION_DRAFT_REQUIRED', 'Save this section before publishing.');
      const old = await payload(c, section, s.draft_revision_id);
      let data = validateSection(section, publishing ? old : raw, old);
      data = sectionStatus(section, data, publishing);
      for (const id of new Set((data.staff || []).map(row => managedPhotoId(row.image)).filter(Boolean))) {
        const [photos] = await c.execute('SELECT id FROM photo_assets WHERE id=?', [id]);
        if (!photos.length) throw new ContentError(400, 'PHOTO_NOT_FOUND', 'A staff photo is missing. Upload it again before saving.');
      }
      const revision = Number(s.revision) + 1;
      const action = `${publishing ? 'publish' : 'save'}_${section}`;
      const next = { ...data, revision };
      const [insert] = await c.execute('INSERT INTO content_section_revisions (section,workspace_revision,action,snapshot_json,actor_id) VALUES (?,?,?,?,?)', [section, revision, action, JSON.stringify(next), actorId]);
      await c.execute(`UPDATE content_section_state SET revision=?,draft_revision_id=?${publishing ? ',published_revision_id=?' : ''} WHERE section=?`, [revision, insert.insertId, ...(publishing ? [insert.insertId] : []), section]);
      await c.execute('INSERT INTO activity_log (actor_id,action,entity_type,entity_id,revision,summary_json) VALUES (?,?,?,?,?,?)', [actorId, action, 'content_section', section, revision, JSON.stringify({ previous_draft_revision_id: s.draft_revision_id, previous_published_revision_id: s.published_revision_id, ...Object.fromEntries(keysFor(section).map(key => [key, data[key].length])) })]);
      await c.commit();
      return next;
    } catch (error) { await c.rollback().catch(() => {}); throw error; }
    finally { c.release(); }
  }
  return {
    ...createLiveSections({getPool, state, payload}),
    readSectionDraft: section => read(section, false),
    readSectionPublic: section => read(section, true),
    saveSectionDraft: (section, raw, options) => write(section, raw, options, false),
    publishSection: (section, options) => write(section, null, options, true),
  };
}
