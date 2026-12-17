import test, {before,after} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createServer} from 'vite';
import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
let vite, photos;
before(async()=>{
  vite=await createServer({configFile:false,esbuild:{jsx:'automatic'},server:{middlewareMode:true},optimizeDeps:{noDiscovery:true,entries:[],include:[]},appType:'custom',logLevel:'error'});
  photos=await vite.ssrLoadModule('/src/lib/photos.ts');
});
after(async()=>{await vite?.close();});
test('browser photo preflight checks file type, empty input and 12 MB limit',()=>{
  for (const file of [{type:'image/svg+xml',size:100},{type:'image/jpeg',size:0},{type:'image/png',size:13*1024*1024}]) assert.throws(()=>photos.validatePhotoFile(file));
  for (const type of ['image/jpeg','image/png','image/webp']) assert.doesNotThrow(()=>photos.validatePhotoFile({type,size:1024}));
});
test('admin previews use private route while existing image references are preserved',()=>{
  assert.equal(photos.adminPhotoSource('/api/public/photos/photo-id'),'/api/admin/photos/photo-id');
  assert.equal(photos.adminPhotoSource('/images/staff/existing.jpg'),'/images/staff/existing.jpg');
  assert.equal(photos.adminPhotoSource('https://example.org/existing.jpg'),'https://example.org/existing.jpg');
});
test('photo field renders real accessible controls and an honest locked-storage message',async()=>{
  const {default:PhotoField}=await vite.ssrLoadModule('/src/admin/components/PhotoField.tsx');
  const html=renderToStaticMarkup(createElement(PhotoField,{name:'Jane Example',image:'/images/jane.jpg',imageAlt:'Jane in the school garden',enabled:false,onChange(){},onBusyChange(){},onPendingChange(){}}));
  assert.match(html,/type="file"/);assert.match(html,/Photo description/);assert.match(html,/Jane in the school garden/);
  assert.match(html,/Remove photo from draft/);assert.match(html,/Live storage stays disabled/);
  assert.doesNotMatch(html,/data:image\//);
});
test('photo controls render loading/error/accessibility states and never insert image bytes into staff drafts',async()=>{
  const field=await readFile('src/admin/components/PhotoField.tsx','utf8'),staff=await readFile('src/admin/components/StaffEditor.tsx','utf8');
  for(const token of ['type="file"','aria-busy','role="alert"','Photo description','Use this photo','Remove photo from draft'])assert.ok(field.includes(token),token);
  assert.match(field,/onChange\(\{ image: receipt\.url/);assert.doesNotMatch(field,/onChange\(\{ image: (selection|prepared)/);
  assert.match(staff,/databaseStatus\?\.authentication_configured/);assert.match(staff,/databaseStatus\?\.photo_uploads_enabled/);
  assert.match(staff,/databaseRevision !== null/);
  assert.match(staff,/const locked = Boolean\(databaseBusy \|\| \(databaseMode && \(sectionControls\?\.sectionUncertain \|\| !sectionControls\?\.sectionPublicEnabled\)\)\)/);
  assert.match(staff,/disabled=\{photoBusy \|\| photoPending \|\| locked\}/);
  assert.match(staff,/if \(photoPending\)/);assert.match(field,/onPendingChange\(Boolean\(selection\)\)/);
  assert.match(await readFile('src/pages/FacultyStaffPage.tsx','utf8'),/alt=\{member\.(?:imageAlt \|\| member\.)?name\}/);
});
