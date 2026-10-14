# aplikasi-buku-resep-dan-menu-masakan-keluarga
# Aplikasi Buku Resep dan Menu Masakan Keluarga

Kode Proyek: **PBLIF1-PA10**

Aplikasi untuk menyimpan resep masakan yang sering dibuat oleh keluarga atau anak kos, lengkap dengan kategori menu, bahan, dan langkah memasak.

## Tujuan Aplikasi

- Mendigitalisasi pencatatan resep, kategori, bahan, dan langkah memasak secara terstruktur.
- Menyediakan operasi tambah, tampil, ubah, dan hapus (CRUD) yang tersimpan pada basis data relasional.
- Memudahkan pengguna menemukan resep melalui pencarian dan filter.
- Menghasilkan rekap sederhana untuk memantau jumlah resep.

## Anggota Kelompok

| Nama | NIM | Modul yang Dikerjakan |
|------|-----|-----------------------|
| GELVIN RAYMOND PAKPAHAN | 3312601019 | Kategori dan Resep |
| MUHAMMAD HAFIZD | 3312601020 | Bahan dan Langkah Memasak |

## Fitur (Kebutuhan Fungsional)

| Kode | Fitur |
|------|-------|
| FR-01 | CRUD kategori resep |
| FR-02 | CRUD resep: nama, kategori, porsi, waktu memasak, deskripsi |
| FR-03 | CRUD bahan resep: nama bahan, jumlah, satuan |
| FR-04 | CRUD langkah memasak secara berurutan |
| FR-05 | Pencarian resep berdasarkan nama, kategori, bahan |
| FR-06 | Penandaan resep favorit |
| FR-07 | Rekap jumlah resep per kategori dan daftar favorit |

## Aktor

- **Pengguna** (keluarga atau anak kos): mengelola kategori, resep, bahan, langkah, pencarian, favorit, dan rekap.

## Rancangan Basis Data

| Tabel | Fungsi |
|-------|--------|
| `kategori_resep` | Menyimpan kategori menu |
| `resep` | Menyimpan data resep dan status favorit |
| `bahan_resep` | Menyimpan bahan tiap resep |
| `langkah_resep` | Menyimpan langkah memasak berurutan tiap resep |

## Halaman Aplikasi

- Beranda (kartu kategori dan resep favorit)
- Kategori
- Resep (daftar dan pencarian)
- Form Resep
- Detail Resep
- Favorit
- Rekap

## Struktur Folder

```
.
├── docs/       # dokumen proyek (laporan, diagram, mockup)
├── database/   # rancangan dan file SQL basis data
├── src/        # kode program aplikasi
└── README.md
```

