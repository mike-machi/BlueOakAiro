export type Account = {id:string;name:string;email:string;role:'owner'|'admin';status:'active'|'pending'|'disabled'};
export type AccountAudit = {id:string;at:string;actor:string;action:string;target:string};
export type AccountsResponse = {accounts:Account[];audit:AccountAudit[]};
export type LinkResponse = {setupUrl?:string;expiresAt?:number;ok?:boolean};
/** Same-origin, server-mediated account requests. Never store passwords or setup links. */
export async function accountRequest<T>(path:string,body?:unknown):Promise<T>{
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
 try{
  const response=await fetch(path,{method:body===undefined?'GET':'POST',credentials:'same-origin',cache:'no-store',referrerPolicy:'no-referrer',signal:controller.signal,headers:{Accept:'application/json','X-Requested-With':'XMLHttpRequest',...(body===undefined?{}:{'Content-Type':'application/json'})},...(body===undefined?{}:{body:JSON.stringify(body)})});
  if(!response.headers.get('content-type')?.includes('application/json'))throw new Error('The account service is unavailable. Check that the Node server is running.');
  const value=await response.json();
  if(!response.ok){if(response.status===401&&['AUTH_REQUIRED','UNAUTHENTICATED'].includes(value.error?.code))window.dispatchEvent(new Event('blueoak:session-expired'));throw new Error(value.error?.message||'The account request could not be completed.');}
  return value as T;
 }catch(error){if(controller.signal.aborted)throw new Error('The account request timed out. Refresh the list before trying again.');throw error;}
 finally{clearTimeout(timer);}
}
