import {useEffect,useState} from 'react';
export default function Install(){
 const [ev,setEv]=useState(window.installEvent),[help,setHelp]=useState(false),[done,setDone]=useState(matchMedia('(display-mode: standalone)').matches);
 useEffect(()=>{const a=()=>setEv(window.installEvent),b=()=>setDone(true);addEventListener('installready',a);addEventListener('appinstalled',b);
  return()=>{removeEventListener('installready',a);removeEventListener('appinstalled',b)}},[]);
 if(done)return null;
 const go=async()=>{if(!ev)return setHelp(!help);ev.prompt();await ev.userChoice;window.installEvent=null;setEv(null)};
 return <div><button onClick={go}>Install App</button>{help&&<p>In Chrome, tap ⋮, then “Install app” or “Add to Home screen”.</p>}</div>;
}
