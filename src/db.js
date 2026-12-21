let p,owner;
export const setOwner=u=>{owner=u};
const open=()=>p||=new Promise((ok,no)=>{const r=indexedDB.open('pan-tracker',1);
 r.onupgradeneeded=()=>{r.result.createObjectStore('entries',{keyPath:'id'});r.result.createObjectStore('meta')};
 r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
const run=async(stores,mode,fn)=>{const db=await open();return new Promise((ok,no)=>{const t=db.transaction(stores,mode),out=fn(t);
 t.oncomplete=()=>ok(out?.result);t.onerror=t.onabort=()=>no(t.error)})};
export const allRows=()=>run('entries','readonly',t=>t.objectStore('entries').getAll());
export const getEntries=async()=>(await allRows()).filter(e=>e.u===owner&&!e.deleted);
const stamp=e=>({...e,u:owner,dirty:true,updatedAt:Date.now()});
export const putEntry=e=>run('entries','readwrite',t=>{t.objectStore('entries').put(stamp(e))});
export const deleteEntry=async id=>{const e=(await allRows()).find(x=>x.id===id);if(e)await putEntry({...e,deleted:true})};
// change rows atomically; fn returns the new row, or nothing to leave it
export const mutate=(ids,fn)=>run('entries','readwrite',t=>{const s=t.objectStore('entries');ids.forEach(id=>{const r=s.get(id);r.onsuccess=()=>{const n=fn(r.result,id);if(n)s.put(n)}})});
export const getSettings=()=>run('meta','readonly',t=>t.objectStore('meta').get('settings'));
export const saveSettings=s=>run('meta','readwrite',t=>{t.objectStore('meta').put(s,'settings')});
export const replaceAll=async(entries,s)=>{const keep=new Set(entries.map(e=>e.id));
 for(const e of await getEntries())if(!keep.has(e.id))await putEntry({...e,deleted:true});
 for(const e of entries)await putEntry({...e,deleted:false});await saveSettings(s)};
