import {useEffect,useState,type FormEvent} from 'react';
import {Link} from 'react-router-dom';
import {KeyRound,CheckCircle} from 'lucide-react';
import {Button} from '../../components/ui/button';
import {Input} from '../../components/ui/input';
import {accountRequest} from '../../lib/admin-accounts-api';
import '../admin.css';
// Capture in component state only. URL fragments never travel in HTTP requests.
export default function AccountSetupPage(){
 const [token]=useState(()=>new URLSearchParams(window.location.hash.slice(1)).get('token')||'');
 const [password,setPassword]=useState(''),[confirmation,setConfirmation]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState(''),[done,setDone]=useState(false);
 useEffect(()=>{window.history.replaceState(window.history.state,'',window.location.pathname+window.location.search);const previous=document.querySelector<HTMLMetaElement>('meta[name="referrer"]'),old=previous?.content,meta=previous||document.createElement('meta');meta.name='referrer';meta.content='no-referrer';if(!previous)document.head.appendChild(meta);return()=>{if(previous)meta.content=old||'';else meta.remove();};},[]);
 async function submit(event:FormEvent){event.preventDefault();setError('');if(password!==confirmation){setError('The passwords do not match.');return;}setBusy(true);try{await accountRequest('/api/auth/complete-setup',{token,password});setDone(true);setPassword('');setConfirmation('');}catch(e){setError(e instanceof Error?e.message:'Unable to set your password.');}finally{setBusy(false);}}
 return <div className="admin-shell admin-auth-page"><section className="admin-auth-card admin-stack" aria-labelledby="setup-title">
  <Link to="/" className="admin-logo-link"><img src="/images/blue-oak-logo.png" width="180" height="85" alt="Blue Oak Charter School"/></Link>
  {done?<><CheckCircle aria-hidden="true"/><h1 id="setup-title">Your password is ready</h1><p>Sign in with your email and new password. Previous sessions have been signed out.</p><Button asChild><Link to="/admin/login">Go to sign-in</Link></Button></>:<><KeyRound aria-hidden="true"/><div><p className="admin-eyebrow">School website administration</p><h1 id="setup-title">Set your password</h1></div>
  <p className="admin-muted">Choose a unique password of 15–128 characters with uppercase and lowercase letters, a number, and a symbol. This private link works once; no Google account is required.</p>
  {!token?<p role="alert" className="admin-error">This setup link is missing or incomplete. Ask an Owner to send a new link. Reopening the original link is necessary if you refreshed this page.</p>:<form onSubmit={submit} className="admin-stack"><label className="admin-account-label" htmlFor="setup-password">New password<Input id="setup-password" type="password" autoComplete="new-password" minLength={15} maxLength={128} required disabled={busy} value={password} onChange={e=>setPassword(e.target.value)}/></label><label className="admin-account-label" htmlFor="setup-confirm">Confirm password<Input id="setup-confirm" type="password" autoComplete="new-password" minLength={15} maxLength={128} required disabled={busy} value={confirmation} onChange={e=>setConfirmation(e.target.value)}/></label>{error&&<p className="admin-error" role="alert">{error}</p>}<Button disabled={busy} type="submit">{busy?'Setting password…':'Set password'}</Button></form>}
  <Link to="/admin/login" className="admin-inline-link">Back to sign-in</Link></>}
 </section></div>;
}
