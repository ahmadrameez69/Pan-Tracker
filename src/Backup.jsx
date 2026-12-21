import {useState} from 'react';
import * as db from './db.js';
import {toJSON,toCSV,report,parseBackup,download} from './files.js';
export default function Backup({entries,settings,act,today}){
 const [month,setMonth]=useState(today.slice(0,7)),[msg,setMsg]=useState('');
 const load=async e=>{const file=e.target.files[0];e.target.value='';if(!file)return;
  try{const d=parseBackup(await file.text());
   if(!confirm(`Replace ALL current data (${entries.length} entries) with this backup (${d.entries.length} entries)?`))return;
   await act(()=>db.replaceAll(d.entries,d.settings));setMsg('Backup imported.')}catch(x){setMsg(x.message)}};
 return <section><h2>Backup</h2>
  <button onClick={()=>download(`pan-backup-${today}.json`,toJSON(entries,settings),'application/json')}>Export JSON</button>
  <button onClick={()=>download(`pan-records-${today}.csv`,toCSV(entries),'text/csv')}>Export CSV</button>
  <label>Restore from JSON<input type="file" accept=".json,application/json" onChange={load}/></label>
  <p role="status">{msg}</p><h2>Monthly report</h2>
  <label>Month<input type="month" value={month} onChange={e=>setMonth(e.target.value)}/></label>
  <button className="main" disabled={!month} onClick={()=>download(`pan-report-${month}.csv`,report(entries,month),'text/csv')}>Download report</button>
  <p>Data stays on this phone. Clearing Chrome’s site data or uninstalling may erase it, so export a backup now and then.</p></section>;
}
