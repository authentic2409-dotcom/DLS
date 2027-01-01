/* DLS v9 Service Worker：本体は通信優先（更新がすぐ出る）、図版とフォントは保存優先（オフラインでも出る） */
const V='dls-v9.4.3',IMG='dls-img-1';
const CORE=['./','./index.html','./app.css?v=9.4.3','./app.js?v=9.4.3','./sync.js?v=9.4.3','./manifest.webmanifest','./dls-study-icon.svg?v=9.4.3','./favicon.svg?v=9.4.3',...['bank','lessons-1','lessons-2','figures','signs','numbers','skills','roadmap'].map(f=>`./content/${f}.js?v=9.4.3`)];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>Promise.allSettled(CORE.map(u=>c.add(new Request(u,{cache:'reload'}))))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil((async()=>{const k=await caches.keys(),old=k.some(n=>/^license-study-shell/.test(n));
 await Promise.all(k.filter(n=>(/^license-study-shell/.test(n)||/^dls-/.test(n))&&n!==V&&n!==IMG).map(n=>caches.delete(n)));await self.clients.claim();
 if(old)for(const c of await self.clients.matchAll({type:'window'}))if(!/nekodoku/.test(c.url))c.navigate(c.url.split('#')[0]).catch(()=>{}) /* v8を開いていた画面を新しい版に切り替える */})()));
const isImg=u=>/\/assets\/rms\//.test(u.pathname)||u.hostname==='upload.wikimedia.org';
const isLib=u=>['fonts.googleapis.com','fonts.gstatic.com','cdn.jsdelivr.net'].includes(u.hostname);
async function cacheFirst(req,name){const c=await caches.open(name),h=await c.match(req.url);if(h)return h;const r=await fetch(req);if(r.ok||r.type==='opaque')c.put(req.url,r.clone());return r}
async function netFirst(req){const c=await caches.open(V);try{const r=await Promise.race([fetch(req,{cache:'no-cache'}),new Promise((_,j)=>setTimeout(()=>j(new Error('slow')),5000))]);if(r.ok)c.put(req.url,r.clone());return r}catch(e){const h=await c.match(req.url)||(req.mode==='navigate'&&(await c.match('./index.html')||await c.match('./')));if(h)return h;return fetch(req)}}
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url);if(isImg(u)||isLib(u))return e.respondWith(cacheFirst(r,IMG));if(u.origin!==location.origin||/\/nekodoku\//.test(u.pathname)||!u.pathname.startsWith(new URL('./',location).pathname))return;e.respondWith(netFirst(r))});
/* 初回起動後に、図版を少しずつ保存する */
self.addEventListener('message',e=>{const w=e.data&&e.data.warm;if(!w)return;e.waitUntil((async()=>{const c=await caches.open(IMG);const q=w.map(u=>new URL(u,location).href);const go=async()=>{while(q.length){const u=q.shift();try{if(!(await c.match(u))){const r=await fetch(u,{mode:u.startsWith(location.origin)?'same-origin':'cors',referrerPolicy:'no-referrer'});if(r.ok)await c.put(u,r)}}catch(x){}}};await Promise.all([go(),go(),go()])})())});
