import {Fragment,useState} from 'react';
import * as db from './db.js';
import {inOrder,sum} from './Diary.jsx';
import {session} from './cloud.js';
import {xlsx} from './xlsx.js';
const pad=n=>String(n).padStart(2,'0'),nice=d=>d.split('-').reverse().join('-');
const save=(name,blob)=>{const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)};
export default function Register({entries,act,today}){
 const [month,setMonth]=useState(today.slice(0,7)),[open,setOpen]=useState(''),[date,setDate]=useState(today),[count,setCount]=useState('');
 const me=session()?.user.id,[y,m]=month.split('-').map(Number);
 const rows=Array.from({length:new Date(y,m,0).getDate()},(_,i)=>{const d=`${month}-${pad(i+1)}`,list=inOrder(entries.filter(e=>e.date===d));return{d,list,total:list.length?sum(list):'',text:list.map(e=>e.count).join(' + ')}});
 const grand=sum(entries.filter(e=>e.date.startsWith(month)));
 const step=n=>{const x=new Date(y,m-1+n,1);setMonth(`${x.getFullYear()}-${pad(x.getMonth()+1)}`);setOpen('')};
 const valid=c=>Number.isInteger(c)&&c>0&&c<=200;
 const add=e=>{e.preventDefault();const c=Number(count);if(!valid(c))return;act(async()=>{
  for(const z of entries.filter(z=>z.date===date&&z.count===0))await db.deleteEntry(z.id);
  await db.putEntry({id:crypto.randomUUID(),date,count:c,note:'',ts:Date.now()})});setCount('');setMonth(date.slice(0,7))};
 const edit=en=>{const v=prompt('New pan count (1 to 200)',en.count);if(v!==null&&valid(Number(v)))act(()=>db.putEntry({...en,count:Number(v)}))};
 const table=[['Date','No. of Pan','Description'],...rows.map(r=>[nice(r.d),r.total,r.text]),['Monthly total',grand,'']];
 const csv=()=>save(`register-${month}.csv`,new Blob([table.map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}));
 const title=new Date(y,m-1).toLocaleString('en',{month:'long',year:'numeric'});
 return <section className="register">
  <form className="noprint" onSubmit={add}><label>Date<input type="date" required value={date} onChange={e=>setDate(e.target.value)}/></label>
   <label>No. of pan<input type="number" inputMode="numeric" min="1" max="200" required value={count} onChange={e=>setCount(e.target.value)}/></label><button className="main">Add entry</button></form>
  <div className="seg noprint"><button onClick={()=>step(-1)}>Previous</button><button onClick={()=>step(1)}>Next</button></div>
  <h2>Pan register, {title}</h2>
  <p className="noprint">Today: {sum(entries.filter(e=>e.date===today))} | This month: {grand} | Lifetime: {sum(entries)}</p>
  <table className="reg"><thead><tr><th>Date</th><th>No. of Pan</th><th>Description</th></tr></thead>
   <tbody>{rows.map(r=><Fragment key={r.d}><tr onClick={()=>{setOpen(open===r.d?'':r.d);setDate(r.d)}}><td>{nice(r.d)}</td><td>{r.total}</td><td>{r.text}</td></tr>
    {open===r.d&&<tr className="noprint"><td colSpan="3">{r.list.length?r.list.map(en=><div key={en.id}>{en.count} {en.note} {en.by&&en.by!==me?<b>Added by Owner</b>:<><button onClick={()=>edit(en)}>Edit</button> <button onClick={()=>confirm('Delete this entry?')&&act(()=>db.deleteEntry(en.id))}>Delete</button></>}</div>):'No entries. Use Add entry above.'}</td></tr>}</Fragment>)}
   <tr className="total"><td>Monthly total</td><td>{grand}</td><td/></tr></tbody></table>
  <div className="seg noprint"><button onClick={()=>print()}>PDF / Print</button><button onClick={()=>save(`register-${month}.xlsx`,xlsx(table))}>Excel</button><button onClick={csv}>CSV</button></div>
  <div className="noprint"><h2>{y} history</h2><table className="reg"><tbody>{Array.from({length:12},(_,i)=>{const k=`${y}-${pad(i+1)}`;return <tr key={k} onClick={()=>setMonth(k)}><td>{new Date(y,i).toLocaleString('en',{month:'long'})}</td><td>{sum(entries.filter(e=>e.date.startsWith(k)))}</td></tr>})}
   <tr className="total"><td>Year total</td><td>{sum(entries.filter(e=>e.date.startsWith(y+'-')))}</td></tr></tbody></table></div>
 </section>;
}
