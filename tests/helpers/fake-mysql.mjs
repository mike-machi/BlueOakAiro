// Test-only behavioral fake for the repository's prepared-query protocol.
// This does NOT parse general SQL or validate MySQL syntax, types, indexes or permissions.
const tableNames=['staff_categories','staff_members','announcements','committees','meetings','documents','document_versions','content_revisions','activity_log','photo_assets','governance_people','governance_positions','governance_appointments','governance_revisions','content_section_revisions'];
export function fakeMysqlPool() {
  let database={sectionStates:Object.fromEntries(['staff','announcements'].map(section=>[section,{revision:0,draft_revision_id:null,published_revision_id:null}])),councilState:{revision:0,draft_revision_id:null,published_revision_id:null,import_sha256:null},state:{revision:0,draft_revision_id:null,published_revision_id:null,import_sha256:null},tables:Object.fromEntries(tableNames.map(n=>[n,[]])),ids:Object.fromEntries(tableNames.map(n=>[n,0]))};
  let tail=Promise.resolve();
  const pool={queries:[],maxPacket:4194304,failAudit:false,released:0,commits:0,rollbacks:0,closed:false,
    inspect:()=>structuredClone(database),
    async end(){pool.closed=true;},
    async getConnection(){
      let working,unlock;
      const connection={
        async beginTransaction(){const previous=tail;tail=new Promise(resolve=>{unlock=resolve;});await previous;working=structuredClone(database);},
        async commit(){if(working){database=working;working=null;pool.commits++;unlock();unlock=null;}},
        async rollback(){if(working){working=null;pool.rollbacks++;unlock();unlock=null;}},
        release(){pool.released++;},
        async execute(sql,params=[]){
          pool.queries.push({sql,params:structuredClone(params)});
          const db=working||database;
          if(sql.startsWith('SELECT revision,draft_revision_id,published_revision_id FROM content_section_state'))return [db.sectionStates[params[0]]?[structuredClone(db.sectionStates[params[0]])]:[],[]];
          if(sql==='SELECT snapshot_json FROM content_section_revisions WHERE id=? AND section=?')return [db.tables.content_section_revisions.filter(r=>r.id===Number(params[0])&&r.section===params[1]).map(r=>({snapshot_json:r.snapshot_json})),[]];
          if(sql.startsWith('UPDATE content_section_state SET ')){
            const fields=sql.slice('UPDATE content_section_state SET '.length,sql.indexOf(' WHERE')).split(',').map(s=>s.split('=')[0]);
            fields.forEach((f,i)=>{db.sectionStates[params.at(-1)][f]=params[i];});return [{affectedRows:1},[]];
          }
          if(sql.startsWith('SELECT revision,draft_revision_id'))return [[structuredClone(sql.includes('FROM governance_state')?db.councilState:db.state)],[]];
          if(sql.startsWith('SELECT snapshot_json FROM governance_revisions'))return [db.tables.governance_revisions.filter(r=>r.id===Number(params[0])).map(r=>({snapshot_json:r.snapshot_json})),[]];
          if(sql.startsWith('UPDATE governance_state SET ')){
            const fields=sql.slice('UPDATE governance_state SET '.length,sql.indexOf(' WHERE')).split(',').map(s=>s.split('=')[0]);fields.forEach((f,i)=>{db.councilState[f]=params[i];});return [{affectedRows:1},[]];
          }
          if(sql === 'SELECT @@max_allowed_packet AS max_packet') return [[{max_packet:pool.maxPacket ?? 4194304}],[]];
          if(sql === 'SELECT id FROM photo_assets WHERE id=?') return [db.tables.photo_assets.filter(r=>r.id===params[0]).map(r=>({id:r.id})),[]];
          if(sql === 'SELECT content_type,data_url,size_bytes,width,height FROM photo_assets WHERE id=?') return [db.tables.photo_assets.filter(r=>r.id===params[0]).map(({content_type,data_url,size_bytes,width,height})=>({content_type,data_url,size_bytes,width,height})),[]];
          if(sql.startsWith('SELECT VERSION()'))return [[{version:'FAKE-NOT-MYSQL',database_name:'test-only'}],[]];
          if(sql.startsWith('SELECT snapshot_json'))return [db.tables.content_revisions.filter(r=>r.id===Number(params[0])).map(r=>({snapshot_json:r.snapshot_json})),[]];
          let m=/^SELECT id,legacy_key FROM ([a-z_]+)$/.exec(sql);
          if(m)return [db.tables[m[1]].map(({id,legacy_key})=>({id,legacy_key})),[]];
          m=/^SELECT id FROM ([a-z_]+) LIMIT 1$/.exec(sql);
          if(m)return [db.tables[m[1]].slice(0,1).map(r=>({id:r.id})),[]];
          m=/^SELECT id FROM ([a-z_]+) WHERE legacy_key=\?$/.exec(sql);
          if(m)return [db.tables[m[1]].filter(r=>r.legacy_key===params[0]).map(r=>({id:r.id})),[]];
          if(sql.startsWith('SELECT id,external_reference'))return [db.tables.document_versions.filter(r=>r.document_id===Number(params[0])&&r.version_number===params[1]),[]];
          if(sql==='UPDATE meetings SET active_identity=NULL'){db.tables.meetings.forEach(r=>{r.active_identity=null;});return [{affectedRows:db.tables.meetings.length},[]];}
          if(sql.startsWith('UPDATE documents SET current_version_id=')){const r=db.tables.documents.find(r=>r.id===Number(params[1])&&r.meeting_id===Number(params[2]));if(r)r.current_version_id=params[0];return [{affectedRows:r?1:0},[]];}
          if(sql.startsWith('UPDATE content_state SET ')){
            const fields=sql.slice('UPDATE content_state SET '.length,sql.indexOf(' WHERE')).split(',').map(s=>s.split('=')[0]);
            fields.forEach((f,i)=>{db.state[f]=params[i];});return [{affectedRows:1},[]];
          }
          m=/^INSERT INTO ([a-z_]+) \(([^)]+)\) VALUES/.exec(sql);
          if(m){
            const [,name,columns]=m,keys=columns.split(',');
            if(name==='activity_log'&&pool.failAudit)throw Object.assign(new Error('forced audit failure'),{code:'ER_TEST_AUDIT'});
            const record=Object.fromEntries(keys.map((key,index)=>[key,params[index]]));
            const existing='legacy_key' in record?db.tables[name].find(r=>r.legacy_key===record.legacy_key):null;
            if(existing){Object.assign(existing,record);return [{insertId:existing.id,affectedRows:2},[]];}
            const row={id:++db.ids[name],...record};db.tables[name].push(row);return [{insertId:row.id,affectedRows:1},[]];
          }
          throw new Error('Test fake does not implement SQL: '+sql);
        },
      };
      return connection;
    },
  };
  return pool;
}
export function fixture() {
  return {
    categories:[{id:'office',name:'Office',description:'School office',sort_order:0}],
    committees:[{id:'bocc',name:'Blue Oak Charter Council',abbreviation:'BOCC',schedule:'Monthly'}],
    staff:[{id:'staff-jane',category_id:'office',sort_order:0,name:'Jane Example',title:'Coordinator',bio:'School coordinator',email:'jane@example.org',image:'/images/jane.jpg',joinedYear:2020,phoneExt:'12',status:'published',updated_at:null}],
    announcements:[{id:'news-one',title:'Welcome families',description:'School tour registration is open.',date:'2026-09-01',category:'news',link:'https://example.org/tours',pinned:true,status:'published',updated_at:null}],
    meetings:[{id:'meeting-one',committee_id:'bocc',date:'2026-09-15',note:'',status:'published',updated_at:null,documents:[
      {id:'packet-one',type:'packet',title:'Board packet',part:1,sort_order:0,url:'/docs/packet-1.pdf',original_filename:null,size_bytes:null,upload_state:'existing_link',version:1,status:'published',updated_at:null},
      {id:'packet-two',type:'packet',title:'Board packet',part:2,sort_order:1,url:'/docs/packet-2.pdf',original_filename:null,size_bytes:null,upload_state:'existing_link',version:1,status:'published',updated_at:null},
    ]}],
  };
}
