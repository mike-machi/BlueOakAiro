/**
 * Regression coverage for the public-content-views status-field fix.
 *
 * Confirms that databasePublicViews correctly handles PublicContentData
 * (records without editorial fields) as well as full ContentData (records
 * with status/updated_at), and that the 36-profile roster is preserved.
 *
 * Uses fixture stubs only — no live database.
 */
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createServer } from 'vite';

let vite, views;

before(async () => {
  vite = await createServer({
    configFile: false,
    server: { middlewareMode: true },
    optimizeDeps: { noDiscovery: true, entries: [], include: [] },
    appType: 'custom',
    logLevel: 'error',
  });
  ({ databasePublicViews: views } = await vite.ssrLoadModule('/src/lib/public-content-views.ts'));
});

after(async () => { await vite?.close(); });

/** Build a minimal PublicContentData fixture — no status, no updated_at, no revision. */
function makePublicSnapshot({ staff = [] } = {}) {
  return {
    categories: [{ id: 'cat-1', name: 'Teachers', sort_order: 1 }],
    committees: [],
    staff,
    announcements: [],
    meetings: [],
  };
}

/** Build a minimal full ContentData fixture — includes editorial fields. */
function makeEditorialSnapshot({ staff = [] } = {}) {
  return {
    categories: [{ id: 'cat-1', name: 'Teachers', sort_order: 1 }],
    committees: [],
    staff,
    announcements: [],
    meetings: [],
  };
}

function makePublicStaff(overrides = {}) {
  return {
    id: 'staff-1',
    name: 'Alice Example',
    title: 'Teacher',
    category_id: 'cat-1',
    sort_order: 1,
    bio: null,
    email: null,
    phoneExt: null,
    image: null,
    credentials: null,
    ...overrides,
  };
}

function makeEditorialStaff(overrides = {}) {
  return {
    ...makePublicStaff(overrides),
    status: 'published',
    updated_at: '2026-01-01T00:00:00Z',
    ...overrides,
  };
}

test('public records without status remain visible in the staff roster', () => {
  const staff = [makePublicStaff()];
  const result = views(makePublicSnapshot({ staff }));
  const members = result.staffData.flatMap(g => g.members);
  assert.equal(members.length, 1, 'published public record should appear');
  assert.equal(members[0].id, 'staff-1');
  assert.ok(!('status' in members[0]), 'public record should not carry status');
  assert.ok(!('updated_at' in members[0]), 'public record should not carry updated_at');
});

test('editorial published records remain visible', () => {
  const staff = [makeEditorialStaff({ status: 'published' })];
  const result = views(makeEditorialSnapshot({ staff }));
  const members = result.staffData.flatMap(g => g.members);
  assert.equal(members.length, 1, 'published editorial record should appear');
});

test('editorial draft records are excluded', () => {
  const staff = [makeEditorialStaff({ status: 'draft' })];
  const result = views(makeEditorialSnapshot({ staff }));
  const members = result.staffData.flatMap(g => g.members);
  assert.equal(members.length, 0, 'draft record must not appear in public roster');
});

test('editorial archived records are excluded', () => {
  const staff = [makeEditorialStaff({ status: 'archived' })];
  const result = views(makeEditorialSnapshot({ staff }));
  const members = result.staffData.flatMap(g => g.members);
  assert.equal(members.length, 0, 'archived record must not appear in public roster');
});

test('empty public roster stays empty — no private records leak', () => {
  const result = views(makePublicSnapshot({ staff: [] }));
  const members = result.staffData.flatMap(g => g.members);
  assert.equal(members.length, 0, 'empty roster must remain empty');
});

test('prepared import yields 36 published profiles through public projection', async () => {
  const prepared = JSON.parse(await readFile('server/mysql/bundled-seed.json', 'utf8'));
  // Strip editorial fields to simulate what the public API returns
  const publicStaff = prepared.staff
    .filter(m => m.status === 'published')
    .map(({ status: _s, updated_at: _u, ...rest }) => rest);
  const publicData = {
    categories: prepared.categories,
    committees: prepared.committees,
    staff: publicStaff,
    announcements: prepared.announcements.map(({ status: _s, updated_at: _u, ...rest }) => rest),
    meetings: prepared.meetings.map(({ status: _s, updated_at: _u, documents, ...rest }) => ({
      ...rest,
      documents: documents.map(({ id, type, title, part, sort_order, url }) => ({ id, type, title, part, sort_order, url })),
    })),
  };
  const result = views(publicData);
  const members = result.staffData.flatMap(g => g.members);
  assert.equal(members.length, 36, 'public projection of prepared import must yield 36 profiles');
  assert.ok(members.every(m => !('status' in m)), 'no public record should carry status');
  assert.ok(members.every(m => !('updated_at' in m)), 'no public record should carry updated_at');
});

test('mixed snapshot: public records visible, draft/archived excluded', () => {
  const staff = [
    makePublicStaff({ id: 'pub-1', sort_order: 1 }),
    makeEditorialStaff({ id: 'pub-2', status: 'published', sort_order: 2 }),
    makeEditorialStaff({ id: 'draft-1', status: 'draft', sort_order: 3 }),
    makeEditorialStaff({ id: 'arch-1', status: 'archived', sort_order: 4 }),
  ];
  const result = views(makeEditorialSnapshot({ staff }));
  const members = result.staffData.flatMap(g => g.members);
  assert.equal(members.length, 2, 'only public and published editorial records should appear');
  assert.ok(members.some(m => m.id === 'pub-1'), 'public record must be present');
  assert.ok(members.some(m => m.id === 'pub-2'), 'published editorial record must be present');
  assert.ok(!members.some(m => m.id === 'draft-1'), 'draft must be absent');
  assert.ok(!members.some(m => m.id === 'arch-1'), 'archived must be absent');
});
