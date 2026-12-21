const nice=d=>d.split('-').reverse().join('-');
export const inOrder=list=>[...list].sort((a,b)=>(a.ts||0)-(b.ts||0));
export const sum=list=>list.reduce((t,e)=>t+e.count,0);
export default function Diary({entries,month,setMonth,pick}){
 const list=entries.filter(e=>e.date.startsWith(month));
 const dates=[...new Set(list.map(e=>e.date))].sort();
 const step=n=>{const [y,m]=month.split('-').map(Number),d=new Date(y,m-1+n,1);setMonth(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`)};
 return <div className="diary">
  <h2>Monthly diary</h2>
  <div className="seg"><button onClick={()=>step(-1)}>Previous</button><button onClick={()=>step(1)}>Next</button></div>
  <label>Month and year<input type="month" value={month} onChange={e=>e.target.value&&setMonth(e.target.value)}/></label>
  {!dates.length&&<p>No entries in this month.</p>}
  {dates.map(d=>{const day=inOrder(list.filter(e=>e.date===d));return <button key={d} className="day" onClick={()=>pick(d)}>
   <b>{nice(d)}</b><span>{day.map(e=>e.count).join(' + ')} = {sum(day)}</span></button>})}
  <p className="grand">Monthly grand total: {sum(list)}</p>
 </div>;
}
