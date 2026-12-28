import {useEffect,useMemo,useRef,useState} from 'react';
import {api,getToken} from './cloud.js';
import QR from './qr.js';
const nice=d=>d.split('-').reverse().join('-'),sum=l=>l.reduce((t,e)=>t+e.count,0),when=s=>new Date(s).toLocaleString('en-GB');
const pad=n=>String(n).padStart(2,'0'),now=new Date(),today=`${now.getFullYear()}-${pad(now.getMonth()+1)}-${pad(now.getDate())}`;
async function all(path,t){const out=[];for(let o=0;;o+=1000){const p=await api(`${path}&limit=1000&offset=${o}`,{token:t});out.push(...p);if(p.length<1000)return out}}
export default function Owner({page,owner}){
 const [d,setD]=useState(null),[err,setErr]=useState(''),[q,setQ]=useState(''),[sel,setSel]=useState(null),[month,setMonth]=useState(today.slice(0,7));
 const load=async()=>{try{const t=await getToken();const [profiles,rows,logs]=await Promise.all([all('/rest/v1/profiles?select=*&role=eq.customer&order=id',t),all('/rest/v1/entries?select=*&order=user_id,id',t),all('/rest/v1/entry_audit_logs?select=*&order=id.desc',t)]);setD({profiles,rows:rows.filter(r=>r.user_id!==owner.id),logs});setErr('')}catch{setErr('Could not load. Check your internet connection.')}};
 useEffect(()=>{load()},[page]);
 const stats=useMemo(()=>d&&d.profiles.map(c=>{const mine=d.rows.filter(r=>r.user_id===c.id),on=mine.filter(r=>!r.deleted),M=on.filter(r=>r.date.startsWith(month));
  return{...c,today:sum(on.filter(r=>r.date===today)),month:sum(on.filter(r=>r.date.startsWith(today.slice(0,7)))),life:sum(on),last:on.map(r=>r.date).sort().pop()||'-',
   mActive:sum(M),mDeleted:sum(mine.filter(r=>r.deleted&&r.date.startsWith(month))),mOwner:sum(M.filter(r=>r.created_by!==r.user_id)),
   hasToday:on.some(r=>r.date===today),mine}}),[d,month]);
 if(err)return <section><p role="alert">{err}</p><button onClick={load}>Retry</button></section>;
 if(page==='QR')return <QRPage/>;
 if(!d)return <section>Loading…</section>;
 const live=d.rows.filter(r=>!r.deleted),name=id=>d.profiles.find(p=>p.id===id)?.full_name||'?';
 if(page==='Shop')return <section><h2>Shop dashboard</h2><table className="reg"><tbody>
  {[['Registered customers',d.profiles.length],["Today's paan (all customers)",sum(live.filter(r=>r.date===today))],['This month',sum(live.filter(r=>r.date.startsWith(today.slice(0,7))))],['Total entries',live.length]].map(([a,b])=><tr key={a}><td>{a}</td><td>{b}</td></tr>)}</tbody></table>
  <h2>Today by customer</h2><table className="reg"><tbody>{stats.filter(c=>c.today).map(c=><tr key={c.id}><td>{c.full_name}</td><td>{c.today}</td></tr>)}</tbody></table>
  <h2>Not entered today</h2><p>{stats.filter(c=>!c.hasToday&&c.status==='active').map(c=>c.full_name).join(', ')||'Everyone has entered.'}</p>
  <h2>Recently registered</h2><p>{[...d.profiles].sort((a,b)=>b.created_at.localeCompare(a.created_at)).slice(0,5).map(c=>`${c.full_name} (${nice(c.created_at.slice(0,10))})`).join(', ')||'None yet.'}</p></section>;
 if(page==='Reports'){const days=[...new Set(live.filter(r=>r.date.startsWith(month)).map(r=>r.date))].sort();
  const csv=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([['Customer,Mobile,Active,Customer deleted,Owner added',...stats.map(c=>[`"${c.full_name.replace(/"/g,'""')}"`,c.mobile,c.mActive,c.mDeleted,c.mOwner].join(','))].join('\r\n')],{type:'text/csv'}));a.download=`shop-report-${month}.csv`;a.click()};
  const list=(rows,f)=>rows.filter(r=>r.date.startsWith(month)&&f(r)).map(r=><tr key={r.user_id+r.id}><td>{nice(r.date)}</td><td>{name(r.user_id)}</td><td>{r.count}</td></tr>);
  return <section><label>Month<input type="month" value={month} onChange={e=>e.target.value&&setMonth(e.target.value)}/></label>
  <h2>Customer-wise monthly</h2><table className="reg"><thead><tr><th>Customer</th><th>Active</th><th>Deleted</th><th>Owner added</th></tr></thead><tbody>{stats.map(c=><tr key={c.id}><td>{c.full_name}</td><td>{c.mActive}</td><td>{c.mDeleted}</td><td>{c.mOwner}</td></tr>)}
   <tr className="total"><td>Shop total</td><td>{sum(stats.map(c=>({count:c.mActive})))}</td><td>{sum(stats.map(c=>({count:c.mDeleted})))}</td><td>{sum(stats.map(c=>({count:c.mOwner})))}</td></tr></tbody></table>
  <button onClick={csv}>Download CSV</button><h2>Shop daily</h2><table className="reg"><tbody>{days.map(x=><tr key={x}><td>{nice(x)}</td><td>{sum(live.filter(r=>r.date===x))}</td></tr>)}</tbody></table>
  <h2>Customer-deleted entries</h2><table className="reg"><tbody>{list(d.rows,r=>r.deleted)}</tbody></table>
  <h2>Owner-added entries</h2><table className="reg"><tbody>{list(live,r=>r.created_by!==r.user_id)}</tbody></table></section>}
 const c=sel&&stats.find(x=>x.id===sel);
 if(c)return <Profile c={c} logs={d.logs.filter(l=>l.customer_id===c.id)} back={()=>setSel(null)} reload={load}/>;
 const shown=stats.filter(s=>(s.full_name+(s.mobile||'')).toLowerCase().includes(q.toLowerCase()));
 return <section><label>Search name or mobile<input value={q} onChange={e=>setQ(e.target.value)}/></label>
  <div style={{overflowX:'auto'}}><table className="reg" style={{minWidth:560}}><thead><tr>{['Name','Mobile','Today','Month','Lifetime','Last entry','Status'].map(h=><th key={h}>{h}</th>)}</tr></thead>
  <tbody>{shown.map(s=><tr key={s.id} onClick={()=>setSel(s.id)}><td>{s.full_name}</td><td>{s.mobile}</td><td>{s.today}</td><td>{s.month}</td><td>{s.life}</td><td>{s.last==='-'?'-':nice(s.last)}</td><td>{s.status}</td></tr>)}</tbody></table></div></section>;
}
function Profile({c,logs,back,reload}){
 const [date,setDate]=useState(today),[count,setCount]=useState(''),[note,setNote]=useState(''),[msg,setMsg]=useState('');
 const add=async e=>{e.preventDefault();try{await api('/rest/v1/entries',{method:'POST',token:await getToken(),body:{user_id:c.id,id:crypto.randomUUID(),date,count:Number(count),note:note.slice(0,200),ts:Date.now(),updated_at:Date.now(),deleted:false}});setCount('');setNote('');setMsg('Saved');reload()}catch(x){setMsg(x.message)}};
 const status=async()=>{await api(`/rest/v1/profiles?id=eq.${c.id}`,{method:'PATCH',token:await getToken(),body:{status:c.status==='active'?'suspended':'active'}});reload()};
 return <section><button onClick={back}>Back to customers</button><h2>{c.full_name}</h2><p>C{String(c.customer_no).padStart(4,'0')} | {c.mobile} | {c.status} | joined {nice(c.created_at.slice(0,10))}</p>
  <form onSubmit={add}><h2>Add Paan Entry</h2><label>Date<input type="date" required value={date} onChange={e=>setDate(e.target.value)}/></label><label>Quantity<input type="number" min="1" max="200" required value={count} onChange={e=>setCount(e.target.value)}/></label>
   <label>Description (optional)<input maxLength="200" value={note} onChange={e=>setNote(e.target.value)}/></label><button className="main">Save entry</button><p role="status">{msg}</p></form>
  <button onClick={status}>{c.status==='active'?'Suspend account':'Activate account'}</button>
  <h2>Date-wise history</h2><table className="reg"><thead><tr><th>Date</th><th>Qty</th><th>Status</th></tr></thead><tbody>
  {[...c.mine].sort((a,b)=>b.date.localeCompare(a.date)||b.updated_at-a.updated_at).map(r=><tr key={r.id} className={r.deleted?'deleted':''}><td>{nice(r.date)}</td><td>{r.count}</td>
   <td>{r.deleted?`Customer Deleted Entry, ${when(r.deleted_at)}`:r.created_by!==r.user_id?'Added by Owner':'Active'} {r.note}</td></tr>)}</tbody></table>
  <h2>Audit history</h2><table className="reg"><tbody>{logs.map(l=><tr key={l.id}><td>{when(l.at)}</td><td>{l.action}</td><td>{l.old_count??''}{l.new_count!=null?` > ${l.new_count}`:''}</td></tr>)}</tbody></table></section>;
}
function QRPage(){
 const link=location.origin+location.pathname+'?register=1',box=useRef(),[note,setNote]=useState('');
 const temporary=/localhost|127\.0\.0\.1|-git-|-[a-z0-9]{9}-[a-z0-9-]+\.vercel\.app$/.test(location.hostname);
 const render=(cv,size,x,y)=>{let q;for(let v=3;v<=20;v++)try{q=new QR(v,2);q.addData(link);q.make();break}catch{q=null}
  const n=q.getModuleCount(),cell=Math.floor(size/(n+8)),g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(x,y,cell*(n+8),cell*(n+8));g.fillStyle='#000';
  for(let r=0;r<n;r++)for(let k=0;k<n;k++)if(q.isDark(r,k))g.fillRect(x+(k+4)*cell,y+(r+4)*cell,cell,cell)};
 useEffect(()=>{box.current.width=box.current.height=300;render(box.current,300,0,0)},[link]);
 const save=(cv,name)=>{cv.toBlob(b=>{const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;a.click()})};
 const poster=()=>{const cv=document.createElement('canvas');cv.width=1240;cv.height=1754;const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,1240,1754);g.fillStyle='#17492f';g.textAlign='center';
  g.font='bold 90px sans-serif';g.fillText('Rubab Pan Shop',620,220);g.font='60px sans-serif';g.fillText('Scan to register as a customer',620,320);render(cv,900,170,420);g.font='34px sans-serif';g.fillText(link,620,1500,1100);save(cv,'paan-register-poster.png')};
 return <section><h2>Customer registration QR</h2>{temporary&&<p role="alert">This address looks temporary. Open the app from your permanent address before printing.</p>}
  <canvas ref={box} style={{width:260,height:260,flex:'none'}}/><p style={{overflowWrap:'anywhere'}}>{link}</p>
  <button onClick={()=>save(box.current,'paan-register-qr.png')}>Download QR (PNG)</button><button onClick={poster}>Download printable poster</button>
  <button onClick={()=>navigator.clipboard.writeText(link).then(()=>setNote('Link copied'),()=>setNote('Copy failed'))}>Copy link</button>
  <a href={'https://wa.me/?text='+encodeURIComponent('Register at Rubab Pan Shop: '+link)} target="_blank" rel="noreferrer"><button>Share on WhatsApp</button></a><p role="status">{note}</p></section>;
}
