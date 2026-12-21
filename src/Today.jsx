import {useState} from 'react';
import * as db from './db.js';
import {byDay} from './stats.js';
export default function Today({entries,settings,act,today}){
 const [date,setDate]=useState(today),[count,setCount]=useState(1),[note,setNote]=useState('');
 const days=byDay(entries),n=days[date],list=entries.filter(e=>e.date===date);
 const add=c=>act(async()=>{
  // a zero entry is replaced by real ones, and the reverse
  for(const e of list)if(c===0||e.count===0)await db.deleteEntry(e.id);
  await db.putEntry({id:crypto.randomUUID(),date,count:c,note:c?note.trim():''});setNote('');setCount(1)});
 return <section>
  <label>Day<input type="date" value={date} max={today} onChange={e=>setDate(e.target.value||today)}/></label>
  <div className="tally"><strong>{n??'–'}</strong><span>{n===undefined?'Nothing recorded yet':`pans, target ${settings.dailyTarget}`}</span></div>
  {n===0&&<p className="good">A pan-free day. Well done, enjoy this win! 🎉</p>}
  {n>0&&<p>{n<=settings.dailyTarget?'Within your target. Nice work.':'Recorded. Noticing is progress, and every day is a fresh chance.'}</p>}
  <label>Number of pans<input type="number" inputMode="numeric" min="1" max="200" value={count} onChange={e=>setCount(e.target.value)}/></label>
  <label>Note (optional)<input value={note} onChange={e=>setNote(e.target.value)}/></label>
  <button className="main" disabled={!(Number.isInteger(+count)&&+count>0&&+count<=200)} onClick={()=>add(+count)}>Add pans</button>
  <button onClick={()=>confirm(list.length?'Replace this day’s entries with zero?':'Record zero pans for this day?')&&add(0)}>No pan this day</button>
  <ul>{list.map(e=><li key={e.id}><span>{e.count} {e.note}</span><button onClick={()=>confirm('Delete this entry?')&&act(()=>db.deleteEntry(e.id))}>Delete</button></li>)}</ul>
 </section>;
}
