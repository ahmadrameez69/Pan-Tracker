import {useState} from 'react';
import {api,keep,save} from './cloud.js';
const hash=new URLSearchParams(location.hash.slice(1));
export const recovering=hash.get('type')==='recovery';
export default function Auth({reset,done}){
 const [mode,setMode]=useState(reset?'reset':/register=1/.test(location.search)?'register':'login'),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false);
 const go=async e=>{e.preventDefault();const f=Object.fromEntries(new FormData(e.target)),post=(p,body)=>api('/auth/v1/'+p,{method:'POST',body});
  const back='?redirect_to='+encodeURIComponent(location.origin+location.pathname);setBusy(true);setMsg('');
  try{if(mode==='login')keep(await post('token?grant_type=password',{email:f.email,password:f.password}));
   else if(mode==='register'){const d=await post('signup'+back,{email:f.email,password:f.password,data:{full_name:f.name.trim(),mobile:f.mobile}});d.access_token?keep(d):setMsg('Check your email to confirm, then log in.')}
   else if(mode==='forgot'){await post('recover'+back,{email:f.email});setMsg('If that email is registered, a reset link is on its way.')}
   else{const t=hash.get('access_token');await api('/auth/v1/user',{method:'PUT',token:t,body:{password:f.password}});save(null);history.replaceState(null,'',location.pathname);done()}
  }catch(x){setMsg(x.message)}setBusy(false)};
 return <main><h1>Rubab Pan Shop</h1><form onSubmit={go}>
  {mode==='register'&&<><label>Full name<input name="name" required maxLength="80" pattern=".*\S.*"/></label><label>Mobile number<input name="mobile" type="tel" required pattern="[0-9+ ]{7,15}"/></label></>}
  {mode!=='reset'&&<label>Email<input name="email" type="email" required/></label>}
  {mode!=='forgot'&&<label>{mode==='reset'?'New password':'Password'}<input name="password" type="password" required minLength="8"/></label>}
  <button className="main" disabled={busy}>{{login:'Log in',register:'Register as Customer',forgot:'Send reset link',reset:'Save new password'}[mode]}</button></form>
  <p role="status">{msg}</p>
  {['login','register','forgot'].filter(m=>m!==mode&&mode!=='reset').map(m=><button key={m} onClick={()=>{setMode(m);setMsg('')}}>{{login:'Log in',register:'Register as Customer',forgot:'Forgot password'}[m]}</button>)}</main>;
}
