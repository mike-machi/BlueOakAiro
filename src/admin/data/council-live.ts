import type {GovernanceData} from '../../data/governance-membership';
import type {ContentStatus} from '../../lib/content-api';
import {assertCouncilSnapshot,councilAccess,type CouncilRequest,type CouncilState} from './council-workspace';
const keys=['people','positions','appointments'] as const;
/** Build a delta, never submit the whole workspace to the live-update route. */
export function buildCouncilRoleChange(before:GovernanceData,after:GovernanceData,positionId:string){
  for(const k of keys)if(before[k].some(old=>!after[k].some(row=>row.id===old.id)))throw new Error('Permanent deletion is disabled. Archive records instead.');
  const position=after.positions.find(p=>p.id===positionId);
  if(!position)throw new Error('The selected role is missing.');
  const changed=<K extends keyof GovernanceData>(k:K):GovernanceData[K]=>after[k].filter(row=>JSON.stringify(row)!==JSON.stringify(before[k].find(old=>old.id===row.id))) as GovernanceData[K];
  if(changed('positions').some(p=>p.id!==positionId)||changed('appointments').some(a=>a.position_id!==positionId))throw new Error('Only the selected role can be updated.');
  return {position_id:positionId,changes:{people:changed('people'),positions:[position],appointments:changed('appointments')}};
}
export async function requestLiveCouncilUpdate(state:CouncilState,after:GovernanceData,positionId:string,status:ContentStatus|null,request:CouncilRequest){
  if(!councilAccess(status)||status?.public_councils_enabled!==true)throw new Error('Public council editing is not available. No update was sent.');
  if(state.revision===null||state.dirty)throw new Error('Open the current roster before updating the website. Bulk edits must stay in Bulk roster tools.');
  const body={...buildCouncilRoleChange(state.data,after,positionId),expected_revision:state.revision};
  const response=await request<{data:unknown}>('/api/admin/governance/role/update-live','POST',body);
  return assertCouncilSnapshot(response.data);
}
