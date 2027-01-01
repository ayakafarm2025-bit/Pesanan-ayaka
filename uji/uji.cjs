// Uji lewat browser: simpan, cadangan, pasang, dan tanpa internet. Data contoh saja, bukan data pelanggan.
// node uji/uji.cjs   (butuh playwright; PW=lokasi modul bila tidak terpasang di sini)
const {chromium}=require(process.env.PW||'playwright'),http=require('http'),fs=require('fs'),os=require('os'),path=require('path'),assert=require('assert');
const J={html:'text/html',js:'text/javascript',png:'image/png',woff2:'font/woff2',webmanifest:'application/manifest+json'},akar=path.join(__dirname,'../site');
const srv=http.createServer((q,r)=>{let f=new URL(q.url,'http://x').pathname.replace(/^\/pesanan/,'');if(f.endsWith('/'))f+='index.html';try{const b=fs.readFileSync(path.join(akar,f));r.writeHead(200,{'content-type':J[f.split('.').pop()]});r.end(b)}catch{r.writeHead(404);r.end()}});
let hal;
(async()=>{await new Promise(y=>srv.listen(0,y));const U=`http://localhost:${srv.address().port}/pesanan/`,tmp=fs.mkdtempSync(path.join(os.tmpdir(),'uji-')),b=await chromium.launch(),c=await b.newContext({viewport:{width:800,height:1100},acceptDownloads:true}),p=await c.newPage(),salah=[];
p.setDefaultTimeout(6000);p.on('pageerror',e=>{salah.push(e.message);console.log('galat halaman:',e.stack)});p.on('console',m=>console.log('konsol:',m.text()));console.log('Chromium',b.version());hal=p;const T=s=>p.textContent(s),tunggu=(s,t)=>p.waitForFunction(([s,t])=>document.querySelector(s)?.textContent.includes(t),[s,t]);
const foto=async n=>process.env.FOTO&&p.screenshot({path:path.join(process.env.FOTO,n+'.png')});
const pesan=async(n,e,h)=>{await p.click('[data-a=baru]:visible');await p.fill('#nama',n);await p.fill('#ekor',String(e));await p.fill('#harga',String(h));await p.click('[data-k=cara][data-v=belum]');await p.click('#f .pri');await p.waitForSelector('#dF',{state:'hidden'})};
await p.goto(U);await tunggu('#note','Belum ada pesanan');assert(await p.isVisible('#na button'));await foto('kosong');
await pesan('Contoh Satu',100,10000);await pesan('Contoh Dua',50,10000);assert(await p.isHidden('#note'));
await p.reload();await tunggu('#all','1.500.000');
// cadangan
await p.click('[data-a=bantuan]:visible');await foto('bantuan');let[d]=await Promise.all([p.waitForEvent('download'),p.click('#dB [data-a=cadangkan]')]);const cad=path.join(tmp,'c.json');await d.saveAs(cad);assert.equal(Object.keys(JSON.parse(fs.readFileSync(cad)).pesanan).length,2);await p.click('#dB .x');
await pesan('Contoh Tiga',10,10000);await tunggu('#all','1.600.000');
// berkas salah ditolak, data tetap
fs.writeFileSync(path.join(tmp,'x.json'),'{"a":1}');await p.setInputFiles('#fc',path.join(tmp,'x.json'));await tunggu('#toast','bukan cadangan');await tunggu('#all','1.600.000');
// pulihkan, lalu urungkan
await p.setInputFiles('#fc',cad);await tunggu('#ki','3 pesanan');await p.click('#kY');await tunggu('#all','1.500.000');await p.click('#toast button');await tunggu('#all','1.600.000');
// dua tab tetap sama
const q=await c.newPage();await q.goto(U);await q.waitForFunction(()=>document.querySelector('#all').textContent.includes('1.600.000'));await pesan('Contoh Empat',10,10000);await q.waitForFunction(()=>document.querySelector('#all').textContent.includes('1.700.000'));await q.close();
// tautan berkunci mengisi perangkat kosong; kunci salah tidak mengubah apa pun
const cr=require('crypto'),kc=cr.randomBytes(32),iv=cr.randomBytes(12),cf=cr.createCipheriv('aes-256-gcm',kc,iv),z=require('zlib').gzipSync(fs.readFileSync(cad)),bin=Buffer.concat([iv,cf.update(z),cf.final(),cf.getAuthTag()]);
const c2=await b.newContext();await c2.route('**/data.bin',r=>r.fulfill({body:bin}));const t=await c2.newPage();await t.goto(U+'#buka='+cr.randomBytes(32).toString('base64url'));await t.waitForFunction(()=>document.querySelector('#toast').textContent.includes('belum bisa dimuat'));await t.goto('about:blank');await t.goto(U+'#buka='+kc.toString('base64url'));await t.waitForFunction(()=>document.querySelector('#all').textContent.includes('1.500.000'));assert(!t.url().includes('buka='));await c2.close();
// bisa dipasang menurut Chrome, dan jalan saat server mati
await p.evaluate(()=>navigator.serviceWorker.ready);const s=await c.newCDPSession(p),e=await s.send('Page.getInstallabilityErrors');console.log('galat pasang:',JSON.stringify(e.installabilityErrors));
srv.closeAllConnections();await new Promise(y=>srv.close(y));await p.goto('about:blank');await p.goto(U);await tunggu('#all','1.700.000');assert(await p.evaluate(()=>document.fonts.ready.then(()=>document.fonts.check('16px Inter'))));await pesan('Contoh Lima',10,10000);await tunggu('#all','1.800.000');
// data sungguhan, hanya lokal
if(process.env.DATA){const k=JSON.parse(fs.readFileSync(process.env.DATA)).pesanan,t=Object.values(k).reduce((s,o)=>s+o.ekor*o.harga,0).toLocaleString('id-ID');await p.setInputFiles('#fc',process.env.DATA);await p.click('#kY');await tunggu('#all',t);console.log('data asli',t);await foto('isi')}
assert.deepEqual(salah,[]);console.log('LULUS');await b.close();fs.rmSync(tmp,{recursive:true})})().catch(async e=>{console.error(e);console.log('layar:',await hal?.evaluate(()=>document.querySelector('#note')?.textContent+' | '+document.querySelector('#sv')?.textContent+' | '+document.querySelector('#toast')?.textContent).catch(x=>x.message));process.exit(1)});
