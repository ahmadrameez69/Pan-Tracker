import {useEffect,useState} from 'react';
import * as db from './db.js';
import {DEFAULTS,key} from './stats.js';
import * as cloud from './cloud.js';
import Auth,{recovering} from './Auth.jsx';
import Register from './Register.jsx';
import Today from './Today.jsx';
import Progress from './Progress.jsx';
import {Reminders,useReminder} from './Reminders.jsx';
import Backup from './Backup.jsx';
import Install from './Install.jsx';
export default function App(){
 const [entries,setEntries]=useState([]),[settings,setSettings]=useState(null),[tab,setTab]=useState('Register'),[user,setUser]=useState(()=>cloud.session()?.user),[reset,setReset]=useState(recovering),[status,setStatus]=useState(''),[error,setError]=useState('');
 const load=async()=>{try{setEntries(await db.getEntries());setSettings({...DEFAULTS,...await db.getSettings()})}catch{setError('Could not open storage. Close private browsing and reload.')}};
 const signedIn=cloud.enabled&&user&&!reset;
 const syncNow=async()=>{if(!signedIn)return;try{await cloud.sync();await load();setStatus('Synced')}catch{setStatus('Saved on this device, will sync later')}};
 useEffect(()=>{const f=()=>setUser(cloud.session()?.user);addEventListener('session',f);return()=>removeEventListener('session',f)},[]);
 useEffect(()=>{(async()=>{if(signedIn)await cloud.claim();await load();await syncNow()})();
  const t=setInterval(syncNow,30000);addEventListener('online',syncNow);return()=>{clearInterval(t);removeEventListener('online',syncNow)}},[user?.id,reset]);
 const act=async fn=>{try{await fn();await load();setError('');syncNow()}catch{setError('That did not save. Check free space and try again.')}};
 const update=patch=>act(()=>db.saveSettings({...settings,...patch}));
 useReminder(settings,entries,update);
 if(cloud.enabled&&(!user||reset))return <Auth key={String(reset)} reset={reset} done={()=>setReset(false)}/>;
 if(!settings)return <main>{error||'Loading…'}</main>;
 const p={entries,settings,update,act,today:key(new Date())};
 const View={Register,Today,Progress,Reminders,Backup}[tab];
 return <><header><h1>Daily Pan Tracker</h1><Install/></header>
  <main>{signedIn&&<p className="noprint">{user.user_metadata?.full_name} ({user.email}{user.user_metadata?.mobile&&', '+user.user_metadata.mobile}). {status} <button onClick={()=>confirm('Log out? Unsynced records stay on this device.')&&cloud.logout()}>Log out</button></p>}{error&&<p role="alert">{error}</p>}<View {...p}/></main>
  <nav>{['Register','Today','Progress','Reminders','Backup'].map(t=><button key={t} aria-current={t===tab} onClick={()=>setTab(t)}>{t}</button>)}</nav></>;
}
