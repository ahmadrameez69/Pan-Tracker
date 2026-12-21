export const DEFAULTS={dailyTarget:5,reduction:10,reminderOn:false,time:'21:00',lastNotified:''};
const pad=n=>String(n).padStart(2,'0');
export const key=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
export const byDay=es=>es.reduce((m,e)=>(m[e.date]=(m[e.date]||0)+e.count,m),{});
// Only logged days count: a missing day is unknown, not zero.
export function summary(days,match){const v=Object.entries(days).filter(([d])=>match(d)).map(x=>x[1]);
 const total=v.reduce((a,b)=>a+b,0);return{total,logged:v.length,zero:v.filter(n=>n===0).length,avg:v.length?total/v.length:null}}
export function trend(days,kind,now=new Date()){const n={daily:14,weekly:8,monthly:6}[kind];
 return Array.from({length:n},(_,i)=>{const back=n-1-i,y=now.getFullYear(),m=now.getMonth(),d=now.getDate();
  if(kind==='monthly'){const s=new Date(y,m-back,1),k=key(s).slice(0,7);return{label:s.toLocaleString('en',{month:'short'}),...summary(days,x=>x.startsWith(k))}}
  if(kind==='daily'){const s=new Date(y,m,d-back),k=key(s);return{label:String(s.getDate()),...summary(days,x=>x===k)}}
  const a=new Date(y,m,d-back*7-6),b=key(new Date(y,m,d-back*7)),from=key(a);
  return{label:`${a.getDate()}/${a.getMonth()+1}`,...summary(days,x=>x>=from&&x<=b)}})}
