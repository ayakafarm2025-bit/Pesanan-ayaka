/* Berkas disimpan supaya aplikasi terbuka tanpa internet. Nama cache diawali "pesanan-" karena alamat ini dipakai bersama aplikasi lain. */
const V='pesanan-8b01e39d9fc7',B=["./", "manifest.webmanifest", "ikon-192.png", "ikon-512.png", "ikon-maskable-512.png", "f/inter.woff2", "f/serif.woff2"];
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(B.map(u=>new Request(u,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('pesanan-')&&x!==V).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;
 if(r.mode==='navigate'){e.respondWith(fetch(r,{signal:AbortSignal.timeout(4000)}).then(x=>x.ok?x:Promise.reject()).catch(async()=>await(await caches.open(V)).match('./')||Response.error()));return}
 e.respondWith(caches.open(V).then(c=>c.match(r)).then(x=>x||fetch(r)))});
