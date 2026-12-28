import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';
import {createHash} from 'node:crypto';
import {readdirSync,readFileSync} from 'node:fs';
const sw = () => ({name:'sw', generateBundle(_, bundle){
  const files=['./','./manifest.json','./icon-192.png','./icon-512.png','./maskable-512.png',...Object.keys(bundle).map(f=>'./'+f)];
  const v=createHash('md5').update(files.join()+Object.values(bundle).map(b=>b.code||b.source).join()+readdirSync('public',{withFileTypes:true}).filter(e=>e.isFile()).map(e=>readFileSync('public/'+e.name).toString('base64')).join()).digest('hex').slice(0,8);
  this.emitFile({type:'asset',fileName:'sw.js',source:`const C='pan-${v}',F=${JSON.stringify(files)};
addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(F)).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('pan-')&&n!==C).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
e.respondWith(caches.match(e.request,{ignoreSearch:true,ignoreVary:true}).then(r=>r||fetch(e.request).catch(()=>caches.match('./'))));});
addEventListener('notificationclick',e=>{e.notification.close();e.waitUntil(clients.matchAll({type:'window'}).then(w=>w[0]?w[0].focus():clients.openWindow('./')));});`});
}});
export default defineConfig({base:'./',plugins:[react(),sw()]});
