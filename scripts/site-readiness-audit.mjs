// Read-only source/asset audit. Writes inventory only; does not modify app content.
// Run: node scripts/site-readiness-audit.mjs
import fs from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
const walk = dir => fs.readdirSync(dir, {withFileTypes:true}).flatMap(e => e.isDirectory() ? walk(path.join(dir,e.name)) : [path.join(dir,e.name)]);
const files = walk('src').filter(f=>/\.(tsx?|css)$/.test(f));
const refs = new Map();
const internal = [];
for (const file of files) {
 const text = fs.readFileSync(file,'utf8');
 for (const m of text.matchAll(/["'`](\/(?:images|docs)\/[^"'`\s<>]+)["'`]/g)) {
  const url=m[1]; if(url.includes('${')) continue;
  if(!refs.has(url)) refs.set(url,[]);
  refs.get(url).push({file,line:text.slice(0,m.index).split('\n').length});
 }
 for (const m of text.matchAll(/(?:to|href)=["'](\/[^"']*)["']/g)) internal.push({url:m[1],file,line:text.slice(0,m.index).split('\n').length});
 // Breadcrumbs and other page-local link objects are not JSX attributes.
 if (file.startsWith('src/pages/')) {
  for (const m of text.matchAll(/\bhref:\s*["'](\/[^"']*)["']/g)) internal.push({url:m[1],file,line:text.slice(0,m.index).split('\n').length});
 }
}
const assets=[...refs].map(([url,locations])=>({url,exists:fs.existsSync('public'+decodeURIComponent(url.split(/[?#]/)[0])),locations}));
function data(file) {
 const source=fs.readFileSync(file,'utf8');
 const out=ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}}).outputText;
 const exports={}; new Function('exports',out)(exports); return exports;
}
const {staffData}=data('src/data/staff.ts');
const {announcements}=data('src/data/announcements.ts');
const {archivedYears}=data('src/data/archived-meetings.ts');
const routes=[...fs.readFileSync('src/App.tsx','utf8').matchAll(/<Route path="([^"]+)"/g)].map(m=>m[1]);
const physical=walk('public');
const missing=assets.filter(a=>!a.exists);
const result={
 scope:'Source-level audit; not browser rendering, external link verification, or security certification.',
 routes,
 sourceFiles:files.length,
 publicFiles:physical.length,
 publicBytes:physical.reduce((sum,f)=>sum+fs.statSync(f).size,0),
 counts:{staffCategories:staffData.length,staffMembers:staffData.reduce((s,c)=>s+c.members.length,0),announcements:announcements.length,archiveYears:archivedYears.length,archiveDocumentLinks:archivedYears.reduce((s,y)=>s+y.committees.reduce((n,c)=>n+c.meetings.reduce((a,m)=>a+(m.agendaUrls?.length??0)+(m.minutesUrls?.length??0)+(m.packetUrls?.length??0),0),0),0)},
 staffWithoutImages:staffData.flatMap(c=>c.members.filter(m=>!m.image).map(m=>m.name)),
 duplicateArchiveAbbreviations:archivedYears.flatMap(y=>y.committees.filter((c,i,arr)=>arr.findIndex(a=>a.abbrev===c.abbrev)!==i).map(c=>({year:y.year,abbrev:c.abbrev}))),
 missingAssets:{total:missing.length,archive:missing.filter(a=>a.url.startsWith('/docs/archive/')).length,other:missing.filter(a=>!a.url.startsWith('/docs/archive/'))},
 unresolvedLiteralPageLinks:internal.filter(a=>!/^\/(images|docs)\//.test(a.url)&&!routes.includes(a.url.split(/[?#]/)[0])),
 assets,
};
fs.mkdirSync('docs',{recursive:true});
fs.writeFileSync('docs/site-asset-inventory.json',JSON.stringify(result,null,2)+'\n');
const {assets:_,...summary}=result;
console.log(JSON.stringify(summary,null,2));
console.log('Full inventory: docs/site-asset-inventory.json');
