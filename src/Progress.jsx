import {useState} from 'react';
import {byDay,trend} from './stats.js';
const f=v=>v===null?'–':v.toFixed(1);
export default function Progress({entries,settings,update,today}){
 const [kind,setKind]=useState('daily');
 const days=byDay(entries),data=trend(days,kind),months=trend(days,'monthly'),cur=months[5],prev=months[4];
 const max=Math.max(1,...data.map(d=>d.avg||0));
 const goal=prev.avg===null?null:prev.avg*(1-settings.reduction/100);
 const change=prev.avg&&cur.avg!==null?Math.round((cur.avg-prev.avg)/prev.avg*100):null;
 const within=Object.entries(days).filter(([d,n])=>d.startsWith(today.slice(0,7))&&n<=settings.dailyTarget).length;
 const num=(label,k,max)=><label>{label}<input key={settings[k]} type="number" min="0" max={max} defaultValue={settings[k]} onBlur={e=>{const v=Number(e.target.value);if(e.target.value!==''&&v>=0&&v<=max)update({[k]:Math.round(v)});else e.target.value=settings[k]}}/></label>;
 return <section>
  <div className="seg">{['daily','weekly','monthly'].map(k=><button key={k} aria-current={k===kind} onClick={()=>setKind(k)}>{k}</button>)}</div>
  <h2>Average pans per logged day</h2>
  <div className="bars">{data.map((d,i)=><div key={i} aria-label={`${d.label}: ${f(d.avg)}`}><small>{d.avg===null?'':+d.avg.toFixed(1)}</small><i style={{height:d.avg===null?0:Math.max(3,d.avg/max*120)}}/><small>{d.label}</small></div>)}</div>
  <p>This month: {cur.total} pans, average {f(cur.avg)}, {cur.zero} pan-free days 🌿</p>
  <p>{change===null?'A comparison appears once you have logged two months.':change<=0?`Down ${-change}% from last month. Great going.`:`Up ${change}% from last month. That’s useful to know; small steps count.`}</p>
  <table><tbody>{[...months].reverse().map(m=><tr key={m.label}><td>{m.label}</td><td>{m.logged?`${m.total} pans`:'no entries'}</td><td>avg {f(m.avg)}</td></tr>)}</tbody></table>
  <h2>Your targets</h2>
  {num('Pans per day','dailyTarget',200)}{num('Monthly reduction (%)','reduction',100)}
  <p>{within} of {cur.logged} logged days this month were within your daily target.</p>
  <progress value={within} max={cur.logged||1}/>
  <p>{goal===null?'Your monthly goal starts after your first full month of entries.':cur.avg===null?`Goal: average ${f(goal)} or less.`:cur.avg<=goal?`On track: ${f(cur.avg)} against a goal of ${f(goal)}. 🎉`:`Goal: ${f(goal)}. You’re at ${f(cur.avg)}, and there’s still room to move towards it.`}</p>
 </section>;
}
