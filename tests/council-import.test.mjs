import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {loadAdminModule} from './helpers/load-admin-typescript.mjs';
import {validateGovernance} from '../server/governance-model.mjs';
const {previewCouncilImport,COUNCIL_IMPORT_MAX_BYTES}=await loadAdminModule('src/admin/data/council-import.ts');
const meta=id=>({id,status:'draft',reviewed:true,review_note:'',source_url:''});
function fixture(){
 const data={people:[{...meta('test-person'),display_name:'Synthetic Test Member',public_email:'member@example.org',bio:'',image:'',imageAlt:''}],positions:[{...meta('test-role'),committee_key:'bocc',section:'members',role:'Chair',representation:'Community',grade_label:'',classroom_label:'',teacher_label:'',sort_order:0,show_vacancy:false}],appointments:[{...meta('test-assignment'),person_id:'test-person',position_id:'test-role',term_start:'',term_end:'2028-08',nominated:'',school_year:'',note:'',email_override:'',show_email:true,show_photo:false}]};
 const state={data,revision:3,dirty:false,enabled:true,busy:false};
 const incoming=structuredClone(data);incoming.appointments[0].show_email=false;
 incoming.people.push({...structuredClone(incoming.people[0]),id:'added-person',display_name:'Another Synthetic Member'});
 incoming.positions.push({...structuredClone(incoming.positions[0]),id:'added-role',committee_key:'bofc',role:'Parent Member'});
 incoming.appointments.push({...structuredClone(incoming.appointments[0]),id:'added-assignment',person_id:'added-person',position_id:'added-role'});
 return {state,file:{data:{schema_version:2,...incoming},expected_revision:3}};
}
test('valid file previews additions, retained IDs and visibility changes without mutating input',()=>{const {state,file}=fixture(),before=structuredClone({state,file});const result=previewCouncilImport(JSON.stringify(file),state);assert.equal(result.expectedRevision,3);assert.deepEqual(result.counts.map(r=>[r.existing,r.added,r.total]),[[1,1,2],[1,1,2],[1,1,2]]);assert.ok(result.changes.some(c=>c.field==='show email'&&c.before==='On'&&c.after==='Off'));assert.deepEqual({state,file},before);result.data.people[0].display_name='Changed isolated copy';assert.equal(state.data.people[0].display_name,'Synthetic Test Member');});
test('accepts the existing API request format with implicit schema version 2',()=>{const {state,file}=fixture();delete file.data.schema_version;const result=previewCouncilImport(JSON.stringify(file),state);assert.equal(result.data.people.length,2);assert.deepEqual(validateGovernance(result.data,state.data),result.data);});
test('client-normalized valid data passes hosted validator with previous-ID retention',()=>{const {state,file}=fixture();file.data.people[1].display_name=' Another Synthetic Member ';const result=previewCouncilImport(JSON.stringify(file),state);assert.deepEqual(validateGovernance({schema_version:2,...result.data},state.data),result.data);});
test('vacant roles and shared people are counted without duplicate memberships',()=>{const {state,file}=fixture();file.data.positions.push({...structuredClone(file.data.positions[1]),id:'vacant-role',show_vacancy:true});file.data.positions.push({...structuredClone(file.data.positions[1]),id:'liaison-role'});file.data.appointments.push({...structuredClone(file.data.appointments[1]),id:'shared-assignment',position_id:'liaison-role'});const result=previewCouncilImport(JSON.stringify(file),state).councils.find(c=>c.key==='bofc');assert.deepEqual(result,{key:'bofc',people:1,roles:3,assignments:2,vacancies:1});});
for(const [name,patch,pattern] of [
 ['unloaded workspace',{revision:null},/load/i],['initial reconciliation',{revision:0},/load/i],['unsaved session',{dirty:true},/unsaved/i],['disabled access',{enabled:false},/enabled/i],['busy request',{busy:true},/idle/i],['newer destination revision',{revision:4},/revision/i],
])test('rejects '+name,()=>{const {state,file}=fixture();Object.assign(state,patch);const before=structuredClone(state);assert.throws(()=>previewCouncilImport(JSON.stringify(file),state),pattern);assert.deepEqual(state,before);});
for(const [name,mutate,pattern] of [
 ['wrong file envelope',f=>{f.scope='council-session-backup';},/format/i],
 ['wrong schema',f=>{f.data.schema_version=1;},/schema/i],
 ['missing revision',f=>{delete f.expected_revision;},/revision/i],
 ['unknown row fields',f=>{f.data.people[0].secret='not allowed';},/format/i],
 ['duplicate person IDs',f=>{f.data.people[1].id=f.data.people[0].id;},/duplicated/i],
 ['missing person link',f=>{f.data.appointments[1].person_id='missing';},/references/i],
 ['removal of existing IDs',f=>{f.data.people[0].id='replacement-id';f.data.appointments[0].person_id='replacement-id';},/remove existing/i],
 ['archived history',f=>{f.data.people[1].status='archived';},/draft records only/i],
 ['published rows',f=>{f.data.positions[1].status='published';},/draft records only/i],
 ['multiple assignments to a role',f=>{f.data.appointments[1].position_id=f.data.positions[0].id;},/more than one/i],
 ['email display enabled',f=>{f.data.appointments[1].show_email=true;},/display off/i],
 ['photo display enabled',f=>{f.data.appointments[1].show_photo=true;},/display off/i],
 ['unsafe image URL',f=>{f.data.people[1].image='javascript:alert(1)';},/HTTPS/i],
 ['protocol-relative URL',f=>{f.data.people[1].source_url='//untrusted.example/';},/HTTPS/i],
 ['URL credentials',f=>{f.data.people[1].image='https://user:pass@example.org/a';},/HTTPS/i],
 ['inline photo bytes',f=>{f.data.people[1].image='data:image/png;base64,AAA';},/HTTPS/i],
 ['bad email',f=>{f.data.people[1].public_email='not-an-email';},/email is invalid/i],
 ['bad identifier',f=>{f.data.people[1].id='bad identifier';f.data.appointments[1].person_id='bad identifier';},/identifier is invalid/i],
 ['overlong biography',f=>{f.data.people[1].bio='a'.repeat(6001);},/too long/i],
 ['control characters',f=>{f.data.people[1].bio='bad\u0000text';},/invalid/i],
 ['bad month',f=>{f.data.appointments[1].term_end='2028-13';},/YYYY-MM/i],
 ['reversed term',f=>{f.data.appointments[1].term_start='2029-01';},/cannot precede/i],
 ['invalid section',f=>{f.data.positions[1].section='officers';},/section/i],
 ['invalid ordering',f=>{f.data.positions[1].sort_order=-1;},/ordering/i],
 ['too many records',f=>{f.data.people=Array.from({length:1001},()=>f.data.people[0]);},/oversized/i],
])test('rejects '+name+' without replacing session',()=>{const {state,file}=fixture(),before=structuredClone(state);mutate(file);assert.throws(()=>previewCouncilImport(JSON.stringify(file),state),pattern);assert.deepEqual(state,before);});
test('malformed JSON and byte-limit violations retain the session',()=>{const {state}=fixture();assert.throws(()=>previewCouncilImport('{',state),/not valid JSON/i);assert.throws(()=>previewCouncilImport(' '.repeat(COUNCIL_IMPORT_MAX_BYTES+1),state),/1 MiB/);assert.throws(()=>previewCouncilImport('é'.repeat(COUNCIL_IMPORT_MAX_BYTES/2+1),state),/1 MiB/);});
test('a preview is invalidated by unsaved edits or revision change before staging',()=>{const {state,file}=fixture(),text=JSON.stringify(file);previewCouncilImport(text,state);state.dirty=true;assert.throws(()=>previewCouncilImport(text,state),/unsaved/i);state.dirty=false;state.revision=4;assert.throws(()=>previewCouncilImport(text,state),/revision/i);});
test('staging reparses against current state and neither saves nor publishes nor advances revision',()=>{const provider=readFileSync(new URL('../src/admin/data/CouncilProvider.tsx',import.meta.url),'utf8'),stage=provider.match(/const stageImport=\(text:string\)=>\{([\s\S]*?)\n  \};/)?.[1];assert.ok(stage);assert.match(stage,/previewCouncilImport\(text,\{data,revision,dirty,enabled,busy:running.current\}\)/);assert.match(stage,/setDirty\(true\)/);assert.doesNotMatch(stage,/contentRequest|requestCouncil|fetch\(|setRevision\(|\.save\(|\.publish\(/);});
test('file selection and cancellation stay local; review locks other editor operations',()=>{const component=readFileSync(new URL('../src/admin/components/CouncilImport.tsx',import.meta.url),'utf8'),editor=readFileSync(new URL('../src/admin/components/CouncilEditor.tsx',import.meta.url),'utf8');assert.match(component,/await file.text\(\)/);assert.match(component,/token!==generation.current/);assert.match(component,/Cancel — keep current session/);assert.match(component,/c.stageImport\(text\)/);assert.doesNotMatch(component,/fetch\(|contentRequest|\.save\(|\.publish\(|localStorage|indexedDB/);assert.match(editor,/setEditorPending\(formOpen\|\|importPending\)/);assert.match(editor,/const locked=formOpen\|\|importPending\|\|c.busy/);});
