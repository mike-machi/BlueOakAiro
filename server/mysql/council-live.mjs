import { randomUUID } from 'node:crypto';
import { ContentError, object, identifier } from '../content-model.mjs';
import { managedPhotoId } from '../photos.mjs';
import { emptyGovernance, validateGovernance, assertGovernancePublishable } from '../governance-model.mjs';
const keys = ['people', 'positions', 'appointments'];
const same = (a, b) => JSON.stringify(a && { ...a, status: a.status === 'archived' ? 'archived' : 'active' }) === JSON.stringify(b && { ...b, status: b.status === 'archived' ? 'archived' : 'active' });
const upsert = (rows, updates) => [...rows.map(r => updates.find(n => n.id === r.id) || r), ...updates.filter(n => !rows.some(r => r.id === n.id))];
const reject = (code, message) => { throw new ContentError(409, code, message); };

/** Pure, scoped merge: unrelated saved drafts are never copied into publication. */
export function mergeLiveCouncil(s, raw) {
  object(raw, ['position_id', 'changes']);
  const positionId = identifier(raw.position_id), changes = structuredClone(raw.changes);
  object(changes, keys);
  for (const key of keys) {
    if (!Array.isArray(changes[key]) || changes[key].length > 1000 || changes[key].some(r => !r || typeof r !== 'object' || Array.isArray(r))) throw new ContentError(400, 'INVALID_COUNCIL_CHANGE', 'Send a role-scoped council change.');
    if (new Set(changes[key].map(r => r.id)).size !== changes[key].length) throw new ContentError(400, 'INVALID_COUNCIL_CHANGE', 'Duplicate council change identifiers are not allowed.');
  }
  if (changes.positions.length !== 1 || changes.positions[0]?.id !== positionId || changes.appointments.some(a => a.position_id !== positionId)) reject('COUNCIL_CHANGE_SCOPE', 'Only the selected role and its membership can be updated.');
  const live = s.published;
  const oldAppointments = live.appointments.filter(a => a.position_id === positionId);
  const relatedPeople = new Set([...oldAppointments, ...changes.appointments].map(a => a.person_id));
  if (changes.people.some(p => !relatedPeople.has(p.id))) reject('COUNCIL_CHANGE_SCOPE', 'Unrelated member changes are not permitted.');
  // Compare the selected saved component with the current publication, ignoring
  // only the draft/published label. An unresolved saved edit requires bulk review.
  const componentIds = {
    positions: new Set([positionId]),
    appointments: new Set([...oldAppointments, ...s.draft.appointments.filter(a => a.position_id === positionId)].map(a => a.id)),
    people: new Set(oldAppointments.map(a => a.person_id)),
  };
  for (const key of keys) for (const id of componentIds[key]) {
    if (!same(live[key].find(r => r.id === id), s.draft[key].find(r => r.id === id))) reject('COUNCIL_DRAFT_CONFLICT', 'This role has a separate saved draft. Review it in Bulk roster tools before updating the website.');
  }
  for (const key of keys) for (const row of changes[key]) {
    identifier(row.id);
    if (!['draft', 'published', 'archived'].includes(row.status)) throw new ContentError(400, 'INVALID_COUNCIL_CHANGE', 'Invalid council editorial status.');
    const previous = live[key].find(r => r.id === row.id);
    if (!previous && s.draft[key].some(r => r.id === row.id)) reject('COUNCIL_DRAFT_CONFLICT', 'A new record identifier conflicts with saved drafts. Reload before retrying.');
    if (key === 'appointments' && previous && previous.position_id !== positionId) reject('COUNCIL_CHANGE_SCOPE', 'An appointment cannot be moved from another role.');
    if (key === 'people' && previous && !same(previous, row)) {
      const shared = [...live.appointments, ...s.draft.appointments].some(a => a.person_id === row.id && a.position_id !== positionId);
      if (shared) reject('COUNCIL_SHARED_PROFILE', 'Copy the shared profile for this role before changing it. Other roles must remain unchanged.');
      if (!same(previous, s.draft.people.find(p => p.id === row.id))) reject('COUNCIL_DRAFT_CONFLICT', 'This member has a separate saved draft. Review it before updating the website.');
    }
  }
  const normalized = Object.fromEntries(keys.map(k => [k, changes[k].map(r => ({ ...r, status: r.status === 'archived' ? 'archived' : 'published' }))]));
  const published = validateGovernance(Object.fromEntries(keys.map(k => [k, upsert(live[k], normalized[k])])), live);
  const draft = validateGovernance(Object.fromEntries(keys.map(k => [k, upsert(s.draft[k], normalized[k])])), s.draft);
  assertGovernancePublishable(published);
  return { published, draft, changes: normalized, positionId };
}

/** Uses the existing governance schema and immutable revision history. */
export function createLiveCouncil({ getPool, state, snapshot }) {
  async function readCouncilLive() {
    const c = await getPool().getConnection();
    try {
      await c.beginTransaction(); const s = await state(c); await c.commit();
      return snapshot(s.published, s.revision);
    } catch (e) { await c.rollback().catch(() => {}); throw e; } finally { c.release(); }
  }
  async function updateCouncilRole(raw, { expectedRevision, actorId }) {
    if (typeof actorId !== 'string' || !actorId || actorId.length > 160) throw new ContentError(403, 'ACTOR_REQUIRED', 'A verified administrator identity is required.');
    if (!Number.isSafeInteger(expectedRevision) || expectedRevision < 0) throw new ContentError(400, 'REVISION_REQUIRED', 'Send the loaded council revision.');
    const c = await getPool().getConnection();
    try {
      await c.beginTransaction(); const s = await state(c, true);
      if (Number(s.revision) !== expectedRevision) reject('COUNCIL_REVISION_CONFLICT', 'Council membership changed since you opened it. Your edit is kept. Back it up, cancel, then reload before trying again.');
      // Validate before doing any INSERT/UPDATE, including shared-profile scope.
      const merged = mergeLiveCouncil(s, raw), aliases = {}, legacy = {};
      for (const key of keys) {
        const [rows] = await c.execute(`SELECT id,legacy_key FROM governance_${key}`);
        aliases[key] = new Map(); legacy[key] = new Map();
        for (const row of merged.changes[key]) {
          const existing = rows.find(r => r.id === row.id);
          if (!existing && rows.some(r => r.legacy_key === row.id)) reject('COUNCIL_ID_ALIAS', 'A council identifier already belongs to another record. Reload before retrying.');
          aliases[key].set(row.id, existing?.id || randomUUID());
          legacy[key].set(row.id, existing?.legacy_key || row.id);
        }
      }
      const remap = (data) => validateGovernance(Object.fromEntries(keys.map(key => [key, data[key].map(row => ({ ...row, id: aliases[key].get(row.id) || row.id, ...(key === 'appointments' ? { person_id: aliases.people.get(row.person_id) || row.person_id, position_id: aliases.positions.get(row.position_id) || row.position_id } : {}) }))])));
      const published = remap(merged.published), draft = remap(merged.draft);
      const selectedId = aliases.positions.get(merged.positionId);
      const selectedPeople = published.people.filter(p => published.appointments.some(a => a.position_id === selectedId && a.person_id === p.id && a.status !== 'archived'));
      for (const id of new Set([...merged.changes.people, ...selectedPeople].map(p => managedPhotoId(p.image)).filter(Boolean))) {
        const [rows] = await c.execute('SELECT id FROM photo_assets WHERE id=?', [id]);
        if (!rows.length) throw new ContentError(400, 'PHOTO_NOT_FOUND', 'A council photo is missing. Upload it again before saving.');
      }
      for (const key of keys) for (const changed of merged.changes[key]) {
        const id = aliases[key].get(changed.id), row = draft[key].find(r => r.id === id);
        const record = { id, legacy_key: legacy[key].get(changed.id), ...(key === 'positions' ? { committee_key: row.committee_key } : {}), ...(key === 'appointments' ? { person_id: row.person_id, position_id: row.position_id } : {}), record_json: JSON.stringify(row) };
        const columns = Object.keys(record), updates = columns.filter(k => !['id', 'legacy_key'].includes(k));
        await c.execute(`INSERT INTO governance_${key} (${columns.join(',')}) VALUES (${columns.map(() => '?').join(',')}) ON DUPLICATE KEY UPDATE ${updates.map(k => k + '=?').join(',')}`, [...Object.values(record), ...updates.map(k => record[k])]);
      }
      // Distinct monotonically increasing workspace revisions also satisfy the
      // existing unique revision constraint. Both pointers change in one commit.
      const draftRevision = Number(s.revision) + 1, revision = draftRevision + 1;
      const [dr] = await c.execute('INSERT INTO governance_revisions (workspace_revision,action,snapshot_json,actor_id) VALUES (?,?,?,?)', [draftRevision, 'save_council_role', JSON.stringify(snapshot(draft, draftRevision)), actorId]);
      const payload = snapshot(published, revision);
      const [pr] = await c.execute('INSERT INTO governance_revisions (workspace_revision,action,snapshot_json,actor_id) VALUES (?,?,?,?)', [revision, 'publish_council_role', JSON.stringify(payload), actorId]);
      await c.execute('UPDATE governance_state SET revision=?,draft_revision_id=?,published_revision_id=? WHERE id=1', [revision, dr.insertId, pr.insertId]);
      await c.execute('INSERT INTO activity_log (actor_id,action,entity_type,entity_id,revision,summary_json) VALUES (?,?,?,?,?,?)', [actorId, 'publish_council_role', 'council', aliases.positions.get(merged.positionId), revision, JSON.stringify({ scope: 'single_role', previous_publication_id: s.published_revision_id, previous_draft_id: s.draft_revision_id })]);
      await c.commit(); return payload;
    } catch (e) { await c.rollback().catch(() => {}); throw e; } finally { c.release(); }
  }
  return { readCouncilLive, updateCouncilRole };
}
