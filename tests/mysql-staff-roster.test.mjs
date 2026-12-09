import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createServer } from 'vite';
import { validateSnapshot } from '../server/content-model.mjs';
import { reconcileMeetings } from '../server/reconcile-import.mjs';
let vite, groups, archived, generated, prepared, views;
const departed = ['Hunter Hamblin', 'Angela Aguilar', 'Joan Ferm', 'Jakob Vojnovic', 'Jolynn Aanenson', 'Melissa Brinar', 'Nolan Rae'];
before(async () => {
  vite = await createServer({ configFile: false, server: { middlewareMode: true }, optimizeDeps: { noDiscovery: true, entries: [], include: [] }, appType: 'custom', logLevel: 'error' });
  ({ staffData: groups } = await vite.ssrLoadModule('/src/data/staff.ts'));
  ({ archivedStaffData: archived } = await vite.ssrLoadModule('/src/data/archived-staff.ts'));
  const { createPreviewSeed } = await vite.ssrLoadModule('/src/admin/data/preview-service.ts');
  generated = createPreviewSeed();
  prepared = JSON.parse(await readFile('server/mysql/bundled-seed.json', 'utf8'));
  ({ databasePublicViews: views } = await vite.ssrLoadModule('/src/lib/public-content-views.ts'));
});
after(async () => { await vite?.close(); });
test('roster contains 36 active profiles and retains seven departed identities as archived', () => {
  const active = groups.flatMap(g => g.members);
  assert.equal(active.length, 36);
  assert.equal(archived.length, 7);
  assert.equal(new Set([...active, ...archived].map(m => m.id)).size, 43);
  assert.deepEqual(archived.map(m => m.name).sort(), [...departed].sort());
  assert.ok(archived.every(m => m.status === 'archived'));
  assert.ok(active.every(m => !departed.includes(m.name)));
  assert.ok(!active.some(m => m.name === 'Brittany Jones'));
  assert.equal(active.find(m => m.name === 'Brittany Simons').id, 'staff-classroom-teachers-4');
});
test('classroom grades cover first through eighth exactly once in display order', () => {
  const teachers = groups.find(g => g.id === 'classroom-teachers').members.slice(2);
  assert.deepEqual(teachers.map(m => m.name), ['Brittany Smith', 'Kate McDonald', 'Sarah Garcia', 'Brittany Simons', 'Hannah Hughes', 'Sarah Lee', 'August Miller', 'Emma Todd']);
  assert.deepEqual(teachers.map(m => m.title), ['1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th'].map(n => n + ' Grade Teacher'));
});
test('approved contacts, titles and credentials remain intact', () => {
  const byName = new Map(groups.flatMap(g => g.members).map(m => [m.name, m]));
  assert.equal(byName.get('MaryJo Cummiskey').email, 'mjcummiskey@blueoakcharterschool.org');
  assert.equal(byName.get('Cristina Solis-Herrera').email, 'cristinasolisherrera@blueoakcharterschool.org');
  assert.equal(byName.get('Tim Drury').title, 'Executive Director / Director of Special Education / Director of Maintenance, Safety and Food Services');
  assert.equal(byName.get('Kellie Machi').title, 'Student Services Coordinator / Registrar');
  assert.match(byName.get('Kellie Machi').bio, /graduated in 2026/);
  assert.match(byName.get('Elizabeth Nail').credentials, /MS in Agricultural Economics/);
  assert.doesNotMatch(byName.get('Elizabeth Nail').credentials, /MA in Agricultural Economics/);
  for (const name of ['Jennifer Stough', 'Melissa Hardee', 'Jessica Martin']) assert.ok(!byName.get(name).email);
});
test('all twelve production extensions, including shared lines, match source and prepared import', () => {
  const expected = {
    'Sarah Eblin': '2024',
    'Cristina Solis-Herrera': '2049',
    'Michelle Breeze': '2049',
    'Maggie Buckley': '2006',
    'Kellie Machi': '2037',
    'Kelley Chandler': '2002',
    'Kayla Mahanay': '2007',
    'Luis Ortega': '2050',
    'Ashley Angel': '2011',
    'Natalie Wren': '2007',
    'Kathy Maddox': '2039',
    'Gigi Mettler': '2039',
  };
  const active = groups.flatMap(g => g.members);
  assert.equal(active.filter(m => m.phoneExt).length, 12);
  for (const [name, extension] of Object.entries(expected)) {
    assert.equal(active.find(m => m.name === name)?.phoneExt, extension, name);
    assert.equal(prepared.staff.find(m => m.name === name)?.phoneExt, extension, name);
  }
});
test('production photo refresh adds three portraits and updates Maggie and Elizabeth with local assets', async () => {
  const { default: sharp } = await import('sharp');
  const { createHash } = await import('node:crypto');
  const review = JSON.parse(await readFile('docs/STAFF_PHOTO_REVIEW.json', 'utf8'));
  assert.deepEqual(review.summary, { activeProfiles: 36, productionPortraits: 28, added: 3, replaced: 2, retainedMatching: 23, withoutProductionPortrait: 8 });
  const expected = {
    'Sarah Garcia': '/images/staff/Sarah-Garcia.jpg',
    'Hannah Hughes': '/images/staff/Hannah-Hughes.jpg',
    'Emma Todd': '/images/staff/Emma-Todd.webp',
    'Maggie Buckley': '/images/staff/Maggie-Buckley-2026.jpg',
    'Elizabeth Nail': '/images/staff/Elizabeth-Nail-2026.webp',
  };
  const active = groups.flatMap(g => g.members);
  assert.equal(active.filter(m => m.image).length, 28);
  for (const [name, image] of Object.entries(expected)) {
    assert.equal(active.find(m => m.name === name)?.image, image, name);
    assert.equal(prepared.staff.find(m => m.name === name)?.image, image, name);
    const record = review.profiles.find(m => m.name === name);
    assert.equal(record.result.image, image);
    assert.match(record.productionUrl, /^https:\/\/blueoakcharterschool\.org\/wp-content\/uploads\//);
    const bytes = await readFile(new URL('../public' + image, import.meta.url));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), record.result.sha256, name);
    const metadata = await sharp(bytes).metadata();
    assert.ok(metadata.width >= 640 && metadata.height >= 800, name);
    assert.ok(metadata.width <= 768 && metadata.height <= 1024, name);
    assert.equal(metadata.exif, undefined, name);
    assert.equal(metadata.orientation, undefined, name);
    assert.ok(bytes.length < 300_000, name);
  }
  for (const record of review.profiles.filter(m => m.decision === 'retained-matching')) {
    assert.ok(record.correlation >= 0.99 && record.meanAbsoluteError < 3, record.name);
    const member = active.find(m => m.name === record.name);
    assert.equal(member.image, record.appImage);
    const bytes = await readFile(new URL('../public' + member.image, import.meta.url));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), record.app.sha256, record.name);
  }
  for (const member of active.filter(m => m.image)) {
    await sharp(await readFile(new URL('../public' + member.image, import.meta.url))).raw().toBuffer();
  }
});
test('accepted missing optional staff content remains deferred in source, prepared import and public projection', () => {
  const expected = {
    image: ['August Miller', 'MaryJo Cummiskey', 'Liz Anderson', 'Rosanne McCulley', 'Melissa Hardee', 'Jessica Martin', 'Jennifer Stough', 'Eugene Zhidelev'],
    email: ['Melissa Hardee', 'Jessica Martin', 'Jennifer Stough'],
    bio: ['Hannah Hughes', 'Abigail Segobia', 'MaryJo Cummiskey', 'Liz Anderson', 'Rosanne McCulley', 'Melissa Hardee', 'Jessica Martin', 'Luis Ortega', 'Natalie Wren', 'Shawn Von Rotz', 'Cristina Solis-Herrera', 'Michelle Breeze', 'Jennifer Stough', 'Gigi Mettler', 'Eugene Zhidelev'],
  };
  const active = groups.flatMap(g => g.members);
  const imported = prepared.staff.filter(m => m.status === 'published');
  const projected = views(prepared).staffData.flatMap(g => g.members);
  for (const rows of [active, imported, projected]) {
    assert.equal(rows.length, 36);
    assert.equal(rows.filter(m => !m.phoneExt).length, 24);
    for (const [field, names] of Object.entries(expected)) {
      assert.deepEqual(rows.filter(m => !m[field]).map(m => m.name).sort(), [...names].sort(), field);
    }
  }
  for (const original of imported) {
    const pub = projected.find(m => m.id === original.id);
    assert.ok(pub, original.name + ' missing from public projection');
    assert.deepEqual(pub, original, original.name);
  }
});
test('public profile details render each recorded extension and omit absent extensions', async () => {
  const { createElement } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { default: StaffPhoneExtension } = await vite.ssrLoadModule('/src/components/shared/StaffPhoneExtension.tsx');
  const pageSource = await readFile('src/pages/FacultyStaffPage.tsx', 'utf8');
  assert.ok(pageSource.includes('<StaffPhoneExtension extension={member.phoneExt} />'));
  for (const member of groups.flatMap(g => g.members)) {
    const html = renderToStaticMarkup(createElement(StaffPhoneExtension, { extension: member.phoneExt }));
    if (member.phoneExt) assert.ok(html.includes('Phone extension ' + member.phoneExt), member.name);
    else assert.ok(!html.includes('Phone extension'), member.name);
  }
});
test('fresh exports and prepared import agree and validate without changing archived identities', () => {
  assert.equal(generated.warnings.length, 0);
  const normalize = rows => rows.map(r => JSON.stringify(Object.entries(r).sort(([a], [b]) => a.localeCompare(b)))).sort();
  const validated = validateSnapshot(reconcileMeetings(generated.data).data);
  assert.deepEqual(normalize(validated.staff), normalize(prepared.staff));
});
test('public roster excludes archived staff even when passed the full editorial snapshot', () => {
  const projected = views(generated.data).staffData.flatMap(g => g.members);
  assert.equal(projected.length, 36);
  assert.ok(projected.every(m => m.status === 'published' && !departed.includes(m.name)));
});
