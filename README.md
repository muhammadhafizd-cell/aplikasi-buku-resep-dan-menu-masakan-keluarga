# Buku Resep dan Menu Masakan Keluarga (PRO-10)

Aplikasi web: front-end (HTML, CSS, JavaScript) + back-end PHP + MySQL.

## Cara menjalankan (XAMPP atau Laragon)
1. Salin folder `buku-resep` ke `htdocs` (XAMPP) atau `www` (Laragon).
2. Aktifkan **Apache** dan **MySQL**.
3. Buka phpMyAdmin, lalu **Import** file `database.sql` (membuat basis data `buku_resep`, 4 tabel, dan data uji).
4. Jika user/password MySQL berbeda, ubah `config.php`.
5. Buka `http://localhost/buku-resep/`.

Jangan membuka `index.html` dengan klik dua kali (file://), karena PHP harus dijalankan lewat server.

## Berkas
| Berkas | Fungsi |
|---|---|
| `index.html`, `style.css`, `app.js` | Front-end |
| `api.php` | Back-end (JSON API: kategori, resep, favorit, rekap) |
| `config.php` | Koneksi basis data |
| `database.sql` | Skema 4 tabel + data uji |

## Rute API (`api.php?r=...`)
| Rute | Metode | Fungsi |
|---|---|---|
| `kategori` | GET, POST, PUT (`&id=`), DELETE (`&id=`) | CRUD kategori (hapus ditolak jika dipakai resep) |
| `resep` | GET (`&id=`, `&q=`, `&kategori=`), POST, PUT, DELETE | CRUD resep beserta bahan dan langkah; pencarian nama, kategori, bahan |
| `favorit` | POST (`&id=`) | Tandai atau lepas favorit |
| `rekap` | GET (`&kategori=`, `&waktu=`) | Rekap per kategori, daftar resep, favorit |
| `semua` | GET | Seluruh kategori dan resep |
