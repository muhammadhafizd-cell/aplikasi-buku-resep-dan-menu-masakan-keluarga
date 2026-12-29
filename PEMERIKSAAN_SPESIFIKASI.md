# Pemeriksaan Kesesuaian dengan Spesifikasi PRO-10

Hasil uji otomatis: 37 uji API dan 15 uji antarmuka (UI end-to-end), seluruhnya lulus, tanpa error JavaScript.

| Spesifikasi | Cara pemeriksaan | Hasil |
|---|---|---|
| FR-01 CRUD kategori | Tambah, tampil, ubah, hapus kategori | Sesuai |
| FR-02 CRUD resep (nama, kategori, porsi, waktu, deskripsi) | Tambah, tampil detail, ubah, hapus (bahan dan langkah ikut terhapus) | Sesuai |
| FR-03 CRUD bahan (nama, jumlah, satuan) | Disimpan dan diubah bersama resep | Sesuai |
| FR-04 CRUD langkah berurutan | `nomor_urut` 1..n, urutan dapat diubah | Sesuai |
| FR-05 Pencarian nama, kategori, bahan | Cari per nama, kategori, bahan, dan filter kategori | Sesuai |
| FR-06 Penandaan favorit | Toggle favorit tersimpan di basis data | Sesuai |
| FR-07 Rekap per kategori dan favorit | Angka dibandingkan langsung dengan query SQL; filter waktu <= 30 menit | Sesuai |
| Validasi: field wajib tidak kosong | 7 kasus resep tidak valid dan kategori kosong ditolak | Sesuai |
| Validasi: PK dan FK | 4 tabel, 3 foreign key, FK menolak kategori tidak ada | Sesuai |
| Validasi: konfirmasi sebelum hapus | Dialog tampil sebelum hapus resep dan kategori | Sesuai |
| Validasi: data master dipakai ditolak dihapus | Hapus kategori terpakai ditolak (HTTP 409) | Sesuai |
| Validasi: pesan "Data tidak ditemukan" | Muncul jika pencarian kosong | Sesuai |
| Validasi: notifikasi berhasil atau gagal | Muncul setelah simpan, ubah, hapus | Sesuai |
| Validasi: laporan dari data aplikasi | Rekap dihitung server dari basis data | Sesuai |
| Kriteria: tabel utama dan data uji | 4 tabel berisi data uji | Sesuai |
| Kriteria: skenario lengkap | Input kategori dan resep sampai tampil di rekap | Sesuai |

Catatan: fitur ekspor PDF/Excel tidak wajib pada semester 1, sehingga tidak dibuat.
