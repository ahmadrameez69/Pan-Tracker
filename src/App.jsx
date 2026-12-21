import {useEffect,useState} from 'react';
import * as db from './db.js';
import {DEFAULTS,key} from './stats.js';
import Today from './Today.jsx';
import Progress from './Progress.jsx';
import {Reminders,useReminder} from './Reminders.jsx';
import Backup from './Backup.jsx';
import Install from './Install.jsx';
export default function App(){
 const [entries,setEntries]=useState([]),[settings,setSettings]=useState(null),[tab,setTab]=useState('Today'),[error,setError]=useState('');
 const load=async()=>{try{setEntries(await db.getEntries());setSettings({...DEFAULTS,...await db.getSettings()})}catch{setError('Could not open storage. Close private browsing and reload.')}};
 useEffect(()=>{load()},[]);
 const act=async fn=>{try{await fn();await load();setError('')}catch{setError('That did not save. Check free space and try again.')}};
 const update=patch=>act(()=>db.saveSettings({...settings,...patch}));
 useReminder(settings,entries,update);
 if(!settings)return <main>{error||'Loading…'}</main>;
 const p={entries,settings,update,act,today:key(new Date())};
 const View={Today,Progress,Reminders,Backup}[tab];
 return <><header><h1>Daily Pan Tracker</h1><Install/></header>
  <main>{error&&<p role="alert">{error}</p>}<View {...p}/></main>
  <nav>{['Today','Progress','Reminders','Backup'].map(t=><button key={t} aria-current={t===tab} onClick={()=>setTab(t)}>{t}</button>)}</nav></>;
}
