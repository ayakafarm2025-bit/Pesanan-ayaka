# Pesanan Ayaka Farm

Aplikasi catatan pesanan dan penjualan. Bisa dipasang di HP, tablet, dan komputer, dan berjalan tanpa internet. Tidak ada server dan tidak perlu login.

**Data pesanan tidak ada di repositori ini dan tidak boleh ditambahkan.** Semua pesanan tersimpan di perangkat pengguna (IndexedDB), dan dipindahkan lewat berkas cadangan dari menu Cara pakai.

| Berkas | Isi |
| --- | --- |
| `sumber.html` | Halaman aplikasi. Ubah di sini |
| `alat/lokal.js` | Penyimpanan, cadangan, dan pemasangan |
| `alat/sw.js` | Supaya terbuka tanpa internet |
| `alat/rakit.py` | Merakit semuanya ke `site/`. Jalankan `python3 alat/rakit.py` setelah mengubah |
| `uji/uji.cjs` | Uji lewat browser dengan data contoh |

## Memasang di alamat web

Setiap perubahan di cabang `main` diuji lalu dipasang ke GitHub Pages. Sekali saja: jadikan repositori Public, lalu buka **Settings > Pages** dan pilih **GitHub Actions** pada bagian Source.

Jangan mengganti alamat setelah dipakai. Data tersimpan per alamat.
