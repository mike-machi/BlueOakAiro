import { ContentError, object } from '../content-model.mjs';
import { emptySection, keysFor, validateSection } from '../section-model.mjs';
import { managedPhotoId } from '../photos.mjs';
const upsert = (rows, changes) => [...rows.map(row => changes.find(next => next.id === row.id) || row), ...changes.filter(next => !rows.some(row => row.id === next.id))];
/** Publish only explicitly selected changes, never unrelated saved private drafts. */
export function mergeLiveSection(section, oldDraft, oldPublic, changes, fieldMode) {
  const keys = keysFor(section);
  object(changes, keys, 'changes');
  if (!Object.keys(changes).length) throw new ContentError(400, 'SECTION_CHANGE_REQUIRED', 'Select a section change to update.');
  for (const key of Object.keys(changes)) {
    if (!Array.isArray(changes[key]) || changes[key].length > 5000 || changes[key].some(row => !row || typeof row !== 'object' || Array.isArray(row)) || new Set(changes[key].map(row => row.id)).size !== changes[key].length) throw new ContentError(400, 'INVALID_SECTION_CHANGE', 'Send distinct section records.');
  }
  const candidate = validateSection(section, Object.fromEntries(keys.map(key => [key, upsert(oldDraft[key], changes[key] || [])])), oldDraft);
  if (fieldMode !== undefined) {
    const allowedField = section === 'staff' && fieldMode === 'order' ? 'sort_order' : section === 'announcements' && fieldMode === 'pin' ? 'pinned' : null;
    if (!allowedField || Object.keys(changes).some(key => key !== section)) throw new ContentError(400, 'SECTION_CHANGE_SCOPE', 'Invalid live display action.');
    const comparable = row => row && JSON.stringify({...row, status:row.status==='archived'?'archived':'active'});
    for (const row of candidate[section].filter(row => changes[section]?.some(next => next.id === row.id))) {
      const old = oldDraft[section].find(previous => previous.id === row.id), live = oldPublic[section].find(previous => previous.id === row.id);
      if (!live || comparable(old) !== comparable(live)) throw new ContentError(409, 'SECTION_PRIVATE_EDIT_REVIEW', 'This record has unpublished changes. Open it, review it and use Save & Update before changing its live display settings.');
      const masked = {...old, [allowedField]:row[allowedField], status:row.status};
      if (JSON.stringify(masked) !== JSON.stringify(row)) throw new ContentError(400, 'SECTION_CHANGE_SCOPE', 'Only the selected display setting can change in this action.');
    }
  }
  const selected = Object.fromEntries(keys.map(key => [key, candidate[key].filter(row => changes[key]?.some(next => next.id === row.id)).map(row => key === 'categories' ? row : {...row, status: row.status === 'archived' ? 'archived' : 'published'})]));
  const draft = validateSection(section, Object.fromEntries(keys.map(key => [key, upsert(oldDraft[key], selected[key])])), oldDraft);
  const publication = Object.fromEntries(keys.map(key => [key, upsert(oldPublic[key], selected[key])]));
  // A newly public person needs its selected category, but existing public
  // category descriptions must not be replaced by unrelated private edits.
  if (section === 'staff') for (const person of selected.staff) {
    if (!publication.categories.some(category => category.id === person.category_id)) publication.categories.push(draft.categories.find(category => category.id === person.category_id));
  }
  const published = validateSection(section, publication, oldPublic);
  return {draft, published, selected};
}
export function createLiveSections({getPool, state, payload}) {
  async function updateSectionLive(section, changes, {expectedRevision, actorId, fieldMode}) {
    keysFor(section);
    if (typeof actorId !== 'string' || !actorId.trim() || actorId.length > 160) throw new ContentError(403, 'ACTOR_REQUIRED', 'A verified administrator identity is required.');
    if (!Number.isSafeInteger(expectedRevision) || expectedRevision < 0) throw new ContentError(400, 'REVISION_REQUIRED', 'Send the loaded section revision.');
    const c = await getPool().getConnection();
    try {
      await c.beginTransaction();
      const s = await state(c, section, true);
      if (Number(s.revision) !== expectedRevision) throw new ContentError(409, 'SECTION_REVISION_CONFLICT', 'This section changed. Your form is kept. Back it up, cancel, then reload before trying again.');
      const oldDraft = await payload(c, section, s.draft_revision_id);
      const oldPublic = s.published_revision_id ? await payload(c, section, s.published_revision_id) : emptySection(section);
      const merged = mergeLiveSection(section, oldDraft, oldPublic, changes, fieldMode);
      for (const id of new Set((merged.selected.staff || []).map(row => managedPhotoId(row.image)).filter(Boolean))) {
        const [photos] = await c.execute('SELECT id FROM photo_assets WHERE id=?', [id]);
        if (!photos.length) throw new ContentError(400, 'PHOTO_NOT_FOUND', 'A staff photo is missing. Upload it again before updating.');
      }
      // Distinct revision numbers respect the existing unique(section, workspace_revision) index.
      const draftRevision = Number(s.revision) + 1, revision = draftRevision + 1;
      const [dr] = await c.execute('INSERT INTO content_section_revisions (section,workspace_revision,action,snapshot_json,actor_id) VALUES (?,?,?,?,?)', [section, draftRevision, `save_${section}_live`, JSON.stringify({...merged.draft, revision:draftRevision}), actorId]);
      const [pr] = await c.execute('INSERT INTO content_section_revisions (section,workspace_revision,action,snapshot_json,actor_id) VALUES (?,?,?,?,?)', [section, revision, `update_${section}_live`, JSON.stringify({...merged.published, revision}), actorId]);
      await c.execute('UPDATE content_section_state SET revision=?,draft_revision_id=?,published_revision_id=? WHERE section=?', [revision, dr.insertId, pr.insertId, section]);
      await c.execute('INSERT INTO activity_log (actor_id,action,entity_type,entity_id,revision,summary_json) VALUES (?,?,?,?,?,?)', [actorId, `update_${section}_live`, 'content_section', section, revision, JSON.stringify({scope:'selected_records', previous_draft_revision_id:s.draft_revision_id, previous_published_revision_id:s.published_revision_id, changed_ids:Object.fromEntries(keysFor(section).map(key => [key, merged.selected[key].map(row => row.id)]))})]);
      await c.commit();
      return {...merged.draft, revision};
    } catch (error) { await c.rollback().catch(() => {}); throw error; }
    finally { c.release(); }
  }
  return {updateSectionLive};
}
