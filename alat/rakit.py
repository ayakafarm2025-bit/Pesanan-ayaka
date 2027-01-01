"""Rakit folder site/ dari sumber.html. Jalankan dari akar repositori: python3 alat/rakit.py"""
import hashlib,json,pathlib
S=pathlib.Path('site');a=pathlib.Path('alat')
h=pathlib.Path('sumber.html').read_text();assert h.count('@@LOKAL@@')==1
(S/'index.html').write_text(h.replace('@@LOKAL@@',(a/'lokal.js').read_text()))
ik=lambda n,**k:{'src':n,'sizes':f"{n.split('-')[-1][:-4]}x{n.split('-')[-1][:-4]}",'type':'image/png',**k}
(S/'manifest.webmanifest').write_text(json.dumps({'id':'./','name':'Pesanan Ayaka Farm','short_name':'Pesanan','lang':'id','dir':'ltr','description':'Catatan pesanan dan penjualan ayam.','start_url':'./','scope':'./','display':'standalone','theme_color':'#1c3a4d','background_color':'#f5f5f0','categories':['business','productivity'],'icons':[ik('ikon-192.png'),ik('ikon-512.png'),ik('ikon-maskable-512.png',purpose='maskable')]},indent=1,ensure_ascii=False))
B=['./','manifest.webmanifest','ikon-192.png','ikon-512.png','ikon-maskable-512.png','f/inter.woff2','f/serif.woff2']
v=hashlib.sha256(b''.join((S/(b if b!='./' else 'index.html')).read_bytes() for b in B)).hexdigest()[:12]
(S/'sw.js').write_text((a/'sw.js').read_text().replace('@@VERSI@@',v).replace('@@BERKAS@@',json.dumps(B)))
print('versi',v)
