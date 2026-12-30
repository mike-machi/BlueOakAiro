import { ContentError, emptySnapshot, validateSnapshot, publicSnapshot, object, markPublished } from './content-model.mjs';
export const sectionKeys = Object.freeze({ staff: ['categories', 'staff'], announcements: ['announcements'], meetings: ['committees', 'meetings'] });
export function keysFor(section) {
  if (!Object.hasOwn(sectionKeys, section)) throw new ContentError(404, 'SECTION_NOT_FOUND', 'Unknown content section.');
  return sectionKeys[section];
}
export function emptySection(section) { return Object.fromEntries(keysFor(section).map(key => [key, []])); }
export function validateSection(section, raw, previous) {
  const keys = keysFor(section);
  object(raw, [...keys, 'revision'], 'section');
  const clean = validateSnapshot({ ...emptySnapshot(), ...raw }, previous ? { ...emptySnapshot(), ...previous } : null);
  return Object.fromEntries(keys.map(key => [key, clean[key]]));
}
export function sectionStatus(section, raw, publishing) {
  const data = validateSection(section, raw);
  if (publishing) return Object.fromEntries(keysFor(section).map(key => [key, markPublished({ ...emptySnapshot(), ...data })[key]]));
  for (const row of data[section]) if (row.status !== 'archived') row.status = 'draft';
  return data;
}
export function publicSection(section, raw) {
  const data = publicSnapshot({ ...emptySnapshot(), ...validateSection(section, raw) });
  return Object.fromEntries(keysFor(section).map(key => [key, data[key]]));
}
