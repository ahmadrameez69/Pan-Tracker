import {DEFAULTS,byDay,summary} from './stats.js';
export const toJSON=(entries,settings)=>JSON.stringify({app:'daily-pan-tracker',version:1,entries,settings},null,2);
const cell=v=>{let s=String(v??'');if(/^[=+\-@]/.test(s))s="'"+s;return`"${s.replace(/"/g,'""')}"`};
export const toCSV=es=>['date,count,note',...[...es].sort((a,b)=>a.date.localeCompare(b.date)).map(e=>[e.date,e.count,e.note].map(cell).join(','))].join('\r\n');
export function report(es,month){const list=es.filter(e=>e.date.startsWith(month)),s=summary(byDay(list),()=>true);
 return`Daily Pan Tracker report,${month}\r\nTotal pans,${s.total}\r\nDays logged,${s.logged}\r\nZero-pan days,${s.zero}\r\nAverage per logged day,${s.avg?.toFixed(1)??'-'}\r\n\r\n${toCSV(list)}`}
export function parseBackup(text){const d=JSON.parse(text);
 const ok=d?.app==='daily-pan-tracker'&&Array.isArray(d.entries)&&d.entries.every(e=>typeof e.id==='string'&&/^\d{4}-\d\d-\d\d$/.test(e.date)&&Number.isInteger(e.count)&&e.count>=0);
 if(!ok)throw new Error('This is not a Daily Pan Tracker JSON backup.');
 return{entries:d.entries,settings:{...DEFAULTS,...d.settings}}}
export function download(name,text,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
