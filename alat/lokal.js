/* Penyimpanan di perangkat (IndexedDB), cadangan, dan pemasangan. Dimuat sebelum skrip aplikasi. */
(()=>{
let sambung;const buka=()=>sambung??=new Promise((y,n)=>{const r=indexedDB.open('pesanan-ayaka',1);r.onupgradeneeded=()=>r.result.createObjectStore('orders');r.onsuccess=()=>{r.result.onversionchange=()=>r.result.close();y(r.result)};r.onerror=()=>{sambung=null;n(r.error)}});
const bungkus=e=>({code:e?.name==='QuotaExceededError'?'quota_exceeded':'unavailable'});
/* Semua perubahan dalam satu transaksi: tersimpan seluruhnya atau tidak sama sekali. */
async function tx(mode,fn){let d;try{d=await buka();return await new Promise((y,n)=>{const t=d.transaction('orders',mode),s=t.objectStore('orders');let h;fn(s,v=>h=v,t);t.oncomplete=()=>y(h);t.onerror=t.onabort=()=>n(t.error)})}catch(e){throw e?.code&&typeof e.code==='string'?e:bungkus(e)}}
const semua=()=>tx('readonly',(s,h)=>{const o={},r=s.openCursor();h(o);r.onsuccess=()=>{const c=r.result;if(c){o[c.key]=c.value;c.continue()}}});
const dengar=new Set,kanal=new BroadcastChannel('pesanan-ayaka');
async function kabari(){const o=await semua(),k=Object.keys(o),s={docs:k.map(id=>({id,data:()=>o[id]})),empty:!k.length,metadata:{fromCache:false}};dengar.forEach(f=>f(s))}
kanal.onmessage=()=>kabari().catch(()=>{});
const berubah=async()=>{try{localStorage.setItem('pesanan-ubah',Date.now())}catch{}kanal.postMessage(1);await kabari()};
const doc=p=>{const id=p.split('/')[1];return{id,
 set:async d=>{await tx('readwrite',s=>s.put(d,id));await berubah()},
 update:async d=>{await tx('readwrite',s=>{const r=s.get(id);r.onsuccess=()=>{if(r.result)s.put({...r.result,...d},id)}});await berubah()},
 delete:async()=>{await tx('readwrite',s=>s.delete(id));await berubah()}}};
const db={doc,collection:c=>({doc:()=>doc(c+'/'+crypto.randomUUID()),onSnapshot:(f,g)=>{dengar.add(f);kabari().catch(g)}})};
const unduh=(nama,isi,jenis)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([isi],{type:jenis}));a.download=nama;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000)};
window.claude={use:async k=>k==='db'?(await buka(),db):k==='downloads'?{save:async x=>unduh(x.filename,x.data,'text/csv;charset=utf-8')}:null};
const ganti=async o=>{await tx('readwrite',s=>{s.clear();for(const k in o)s.put(o[k],k)});await berubah()};
const cek=t=>{let j;try{j=JSON.parse(t)}catch{}const o=j?.aplikasi==='pesanan-ayaka-farm'&&j.pesanan;if(!o||typeof o!=='object'||Array.isArray(o)||!Object.values(o).every(x=>x&&typeof x==='object'&&typeof x.bulan==='string'&&Array.isArray(x.bayar)))return null;return o};
let acara=null;const P=window.perangkat={semua,ganti,cek,
 bukaKunci:async k=>{const r=await fetch('data.bin',{cache:'no-store'});if(!r.ok)throw 0;const b=new Uint8Array(await r.arrayBuffer()),q=await crypto.subtle.importKey('raw',Uint8Array.from(atob(k.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),'AES-GCM',false,['decrypt']),d=await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},q,b.slice(12));return new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('gzip'))).text()},
 terpasang:matchMedia('(display-mode: standalone)').matches,siapPasang:()=>!!acara,ubahPasang:()=>{},
 pasang:async()=>{const a=acara;acara=null;await a.prompt();const r=await a.userChoice;P.ubahPasang();return r.outcome},
 cadangkan:async()=>{const o=await semua(),d=new Date,t=new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);unduh(`cadangan-pesanan-ayaka-${t}.json`,JSON.stringify({aplikasi:'pesanan-ayaka-farm',versi:1,dibuat:d.toISOString(),pesanan:o}),'application/json');P.catat();return Object.keys(o).length},
 catat:()=>{try{localStorage.setItem('pesanan-cadangan',Date.now())}catch{}},
 waktu:k=>{try{return+localStorage.getItem('pesanan-'+k)||0}catch{return 0}}};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();acara=e;P.ubahPasang()});
addEventListener('appinstalled',()=>{acara=null;P.terpasang=true;P.ubahPasang()});
navigator.storage?.persist?.().catch(()=>{});
if('serviceWorker'in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
})();
