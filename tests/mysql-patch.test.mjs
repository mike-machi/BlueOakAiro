import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'node:http';
import {createContentApi} from '../server/content-api.mjs';
import {createMysqlRepository} from '../server/mysql/repository.mjs';
import {fakeMysqlPool,fixture} from './helpers/fake-mysql.mjs';

test('item PATCH can add and clear optional fields while rejecting unknown/server fields',async t=>{
  const raw=fixture();delete raw.staff[0].joinedYear;
  const repository=createMysqlRepository({},fakeMysqlPool());
  let data=await repository.importSnapshot(raw,{actorId:'test-operator'});
  const origin='https://school.example.org';
  const api=createContentApi({env:{APP_ORIGIN:origin},repository,authorize:async()=>({id:'verified-test-admin',permissions:['content:read','content:write']})});
  const server=createServer((req,res)=>{void api(req,res,new URL(req.url,'http://local').pathname);});
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
  t.after(async()=>{server.closeAllConnections();await new Promise(resolve=>server.close(resolve));});
  const url=`http://127.0.0.1:${server.address().port}/api/admin/staff/${data.staff[0].id}`;
  async function patch(record){const response=await fetch(url,{method:'PATCH',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({record,expected_revision:data.revision})});return {response,body:await response.json()};}
  let result=await patch({joinedYear:2020});assert.equal(result.response.status,200);data=result.body.data;assert.equal(data.staff[0].joinedYear,2020);
  result=await patch({joinedYear:null});assert.equal(result.response.status,200);data=result.body.data;assert.equal(data.staff[0].joinedYear,undefined);
  result=await patch({id:'forged'});assert.equal(result.response.status,400);assert.equal(result.body.error.code,'SERVER_FIELD');
  result=await patch({actor_id:'forged'});assert.equal(result.response.status,400);assert.equal((await repository.readDraft()).revision,data.revision);
});
