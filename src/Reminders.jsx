import {useEffect,useState} from 'react';
import {key} from './stats.js';
export function useReminder(s,entries,update){
 useEffect(()=>{if(!s?.reminderOn)return;
  const check=async()=>{const now=new Date(),day=key(now);
   if(s.lastNotified===day||now.toTimeString().slice(0,5)<s.time||entries.some(e=>e.date===day)||window.Notification?.permission!=='granted')return;
   const r=await navigator.serviceWorker?.getRegistration();if(!r)return;
   await r.showNotification('Daily Pan Tracker',{body:'A quick check-in: record today’s entry.',icon:'./icon-192.png',tag:'daily'});update({lastNotified:day})};
  check();const t=setInterval(check,30000);document.addEventListener('visibilitychange',check);
  return()=>{clearInterval(t);document.removeEventListener('visibilitychange',check)}},[s,entries]);
}
export function Reminders({settings,update}){
 const [msg,setMsg]=useState('');
 const toggle=async()=>{if(settings.reminderOn)return update({reminderOn:false});
  if(!window.Notification||await Notification.requestPermission()!=='granted')return setMsg('Notifications are blocked. Allow them in Chrome’s site settings.');
  setMsg('');update({reminderOn:true,lastNotified:''})};
 const start=key(new Date()).replace(/-/g,'')+'T'+settings.time.replace(':','')+'00';
 const cal=`https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent('Record today’s pan entry')}&dates=${start}/${start}&recur=RRULE:FREQ%3DDAILY`;
 return <section><h2>Daily reminder</h2>
  <label>Time<input type="time" value={settings.time} onChange={e=>e.target.value&&update({time:e.target.value,lastNotified:''})}/></label>
  <button className="main" onClick={toggle}>{settings.reminderOn?'Turn reminders off':'Turn reminders on'}</button>
  <p role="status">{msg||(settings.reminderOn?'Reminders are on.':'Reminders are off.')}</p>
  <p>This app’s notification works only while Android keeps the app running. For a reminder that arrives when it’s closed, add a calendar event too (needs internet once). Turning reminders off here does not delete that event.</p>
  <a href={cal} target="_blank" rel="noreferrer">Add daily calendar reminder</a></section>;
}
