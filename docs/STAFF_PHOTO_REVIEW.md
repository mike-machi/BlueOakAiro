# Staff portrait review

Compared all 36 active app profiles with the production Teachers and Staff directory. See `STAFF_PHOTO_REVIEW.json` for the retrieval timestamp, production source URLs, original/current image hashes, dimensions, byte sizes, comparison measurements, and per-profile decisions.

## Applied

| Staff member | Action | App asset |
| --- | --- | --- |
| Sarah Garcia | Added missing production portrait | `/images/staff/Sarah-Garcia.jpg` |
| Hannah Hughes | Added missing production portrait | `/images/staff/Hannah-Hughes.jpg` |
| Emma Todd | Added missing production portrait | `/images/staff/Emma-Todd.webp` |
| Maggie Buckley | Replaced legacy app portrait with current production portrait (June 2026 upload path) | `/images/staff/Maggie-Buckley-2026.jpg` |
| Elizabeth Nail | Replaced legacy app portrait with current production portrait (September 2026 upload path) | `/images/staff/Elizabeth-Nail-2026.webp` |

New filenames for replacements avoid browser caches continuing to display old assets. Legacy files are retained for rollback; archived staff assets are unchanged.

## Unchanged

- 23 existing portraits match the current production portraits after normalizing image size/orientation. Encoding, metadata, or resolution changes alone were not treated as new portraits. This includes Tim Drury and Brittany Smith, whose production source images have different dimensions but depict the same portraits.
- Eight active staff have no portrait in either source: August Miller, MaryJo Cummiskey, Liz Anderson, Rosanne McCulley, Melissa Hardee, Jessica Martin, Jennifer Stough, and Eugene Zhidelev. Their existing initials fallback remains.
- Biographies, contact emails, phone extensions, roles, credentials, IDs, archived records, and all non-staff content are unchanged.

## Processing and delivery

Downloaded the portraits from the production profile image URLs. Corrected EXIF orientation, stripped metadata, and resized without enlarging to fit within 768 x 1024. JPEGs use quality 88; WebPs use quality 90. Upload-folder dates identify the production sources, not verified photo-capture dates.

The app serves these as packaged local assets under `public/images/staff/`, not remote hotlinks. Updated both `src/data/staff.ts` and `server/mysql/bundled-seed.json`. The existing deployment packager includes these public assets automatically; no packaging configuration change is necessary.

No database import or live publication was performed.
