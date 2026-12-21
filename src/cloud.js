import {URL_,KEY} from './config.js';
import * as db from './db.js';
export const enabled=!!(URL_&&KEY);
const IDLE=30*864e5;
const read=()=>{try{return JSON.parse(localStorage.getItem('session'))}catch{return null}};
export const save=s=>{s?localStorage.setItem('session',JSON.stringify({...s,seen:Date.now()})):localStorage.removeItem('session');db.setOwner(s?.user.id);dispatchEvent(new Event('session'))};
export function session(){const s=read();if(s&&Date.now()-s.seen>IDLE){save(null);return null}db.setOwner(s?.user.id);return s}
export async function api(path,{method='GET',body,token,headers}={}){
 const r=await fetch(URL_+path,{method,headers:{apikey:KEY,'Content-Type':'application/json',...(token&&{Authorization:'Bearer '+token}),...headers},body:body&&JSON.stringify(body)});
 const text=await r.text(),d=text?JSON.parse(text):null;
 if(!r.ok)throw Object.assign(new Error(d?.msg||d?.error_description||d?.message||'Request failed'),{status:r.status});return d}
export const keep=d=>save({access_token:d.access_token,refresh_token:d.refresh_token,expires_at:Date.now()+d.expires_in*1000,user:d.user});
async function token(){let s=session();if(!s)return;
 if(s.expires_at<Date.now()+60000){try{keep(await api('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:{refresh_token:s.refresh_token}}));s=read()}
  catch(e){if(e.status===400||e.status===401)save(null);throw e}}
 return s.access_token}
export async function logout(){try{await api('/auth/v1/logout?scope=local',{method:'POST',token:await token()})}catch{}save(null)}
let busy;
export const sync=()=>busy||=(async()=>{const t=await token();if(!t)return;const me=session().user.id;
 const dirty=(await db.allRows()).filter(e=>e.u===me&&e.dirty);
 if(dirty.length){await api('/rest/v1/entries?on_conflict=user_id,id',{method:'POST',token:t,headers:{Prefer:'resolution=merge-duplicates'},
   body:dirty.map(e=>({id:e.id,date:e.date,count:e.count,note:(e.note||'').slice(0,200),ts:e.ts||0,updated_at:e.updatedAt,deleted:!!e.deleted}))});
  const sent=Object.fromEntries(dirty.map(e=>[e.id,e.updatedAt]));
  await db.mutate(Object.keys(sent),(e,id)=>e&&e.updatedAt===sent[id]&&{...e,dirty:false})}
 const rows=[];for(let o=0;;o+=1000){const page=await api(`/rest/v1/entries?select=*&order=id&limit=1000&offset=${o}`,{token:t});rows.push(...page);if(page.length<1000)break}
 const remote=Object.fromEntries(rows.map(r=>[r.id,r]));
 await db.mutate(Object.keys(remote),(e,id)=>{const r=remote[id];if(e&&(e.u!==me||e.updatedAt>=r.updated_at))return;
  return{id,date:r.date,count:r.count,note:r.note,ts:r.ts,updatedAt:r.updated_at,deleted:r.deleted,u:me}});
})().finally(()=>{busy=null});
// records made before login belong to whoever confirms they are theirs
export async function claim(){const old=(await db.allRows()).filter(e=>!e.u&&!e.deleted);
 if(old.length&&confirm(`Add the ${old.length} records already on this device to your account?`))for(const e of old)await db.putEntry(e)}
