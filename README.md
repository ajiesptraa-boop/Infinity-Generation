# Portofolio Angkatan

Website statis: `index.html`, `style.css`, `script.js`. Tidak perlu instalasi, cukup buka `index.html` di browser.

## Yang perlu diganti

Cari (Ctrl+F) teks berikut di `index.html`, `robots.txt`, dan `sitemap.xml`, lalu ganti:

| Teks | Ganti dengan |
|---|---|
| `NAMA ANGKATAN` | nama angkatan |
| `NAMA PONDOK` | nama pondok |
| `TAHUN-MASUK`, `TAHUN-BERDIRI`, `LOKASI-PONDOK` | data sebenarnya |
| `USERNAME_INSTAGRAM` | username Instagram tanpa @ |
| `KODE-POST-1/2/3` | kode postingan Instagram |
| `ALAMAT-WEBSITEMU` | alamat website setelah di-hosting |

Lalu:
- Timpa `logo.svg` dengan logo angkatan (atau ganti nama file di HTML jika formatnya PNG).
- Warna utama ada di bagian `:root` pada `style.css`.
- Angka statistik diubah lewat atribut `data-count`.
- Tambah member dengan menyalin satu blok `<li class="member ...">`. Untuk foto, ganti `<div class="avatar">` dengan `<img class="avatar" ...>` (contoh ada di komentar HTML).

## Agar muncul di Google

1. Upload semua file ke GitHub Pages, Netlify, atau Vercel.
2. Pastikan `ALAMAT-WEBSITEMU` di `index.html`, `robots.txt`, dan `sitemap.xml` sudah diganti.
3. Daftarkan di Google Search Console, kirim `sitemap.xml`, lalu Request Indexing.
