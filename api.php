<?php
// Back-end Buku Resep (PHP + MySQL). Semua respons berupa JSON: { ok, message, data }.
// Rute: ?r=semua | kategori | resep | favorit | rekap   (metode GET/POST/PUT/DELETE)
require __DIR__ . '/config.php';
header('Content-Type: application/json; charset=utf-8');

function kirim($data = null, string $pesan = 'OK', int $kode = 200): never {
    http_response_code($kode);
    echo json_encode(['ok' => true, 'message' => $pesan, 'data' => $data], JSON_UNESCAPED_UNICODE);
    exit;
}
function gagal(string $pesan, int $kode = 422, ?array $errors = null): never {
    http_response_code($kode);
    echo json_encode(['ok' => false, 'message' => $pesan, 'errors' => $errors], JSON_UNESCAPED_UNICODE);
    exit;
}
function panjang(string $s): int { return (int)preg_match_all('/./us', $s); }
function like(string $s): string { return '%' . str_replace(['\\', '%', '_'], ['\\\\', '\\%', '\\_'], $s) . '%'; }

try { $pdo = koneksi(); } catch (Throwable $e) {
    // Tambahkan &debug=1 pada alamat api.php untuk melihat penyebab sebenarnya.
    gagal('Tidak dapat terhubung ke basis data. Pastikan MySQL aktif dan config.php benar.', 500, isset($_GET['debug']) ? ['detail' => $e->getMessage()] : null);
}

$metode = $_SERVER['REQUEST_METHOD'];
$rute = $_GET['r'] ?? '';
$id = (int)($_GET['id'] ?? 0);
$in = json_decode(file_get_contents('php://input') ?: '[]', true);
if (!is_array($in)) $in = [];

/* ---------- Fungsi data ---------- */
function daftarKategori(PDO $pdo): array {
    $rows = $pdo->query('SELECT k.id_kategori id, k.nama_kategori nama, COUNT(r.id_resep) jumlah
        FROM kategori_resep k LEFT JOIN resep r ON r.id_kategori = k.id_kategori GROUP BY k.id_kategori, k.nama_kategori ORDER BY k.id_kategori')->fetchAll();
    foreach ($rows as &$k) { $k['id'] = (int)$k['id']; $k['jumlah'] = (int)$k['jumlah']; }
    return $rows;
}
function ambilResep(PDO $pdo, string $where = '', array $p = []): array {
    $st = $pdo->prepare("SELECT r.id_resep id, r.id_kategori idKategori, r.nama_resep nama, r.porsi, r.waktu_menit waktu, r.deskripsi, r.favorit
        FROM resep r JOIN kategori_resep k ON k.id_kategori = r.id_kategori $where ORDER BY r.id_resep");
    $st->execute($p);
    $rows = $st->fetchAll();
    $sb = $pdo->prepare('SELECT nama_bahan nama, jumlah, satuan FROM bahan_resep WHERE id_resep = ? ORDER BY id_bahan');
    $sl = $pdo->prepare('SELECT instruksi FROM langkah_resep WHERE id_resep = ? ORDER BY nomor_urut');
    foreach ($rows as &$r) {
        $r['id'] = (int)$r['id']; $r['idKategori'] = (int)$r['idKategori']; $r['porsi'] = (int)$r['porsi'];
        $r['waktu'] = (int)$r['waktu']; $r['favorit'] = (bool)$r['favorit']; $r['deskripsi'] = $r['deskripsi'] ?? '';
        $sb->execute([$r['id']]); $r['bahan'] = array_map(fn($b) => ['nama' => $b['nama'], 'jumlah' => (float)$b['jumlah'], 'satuan' => $b['satuan']], $sb->fetchAll());
        $sl->execute([$r['id']]); $r['langkah'] = array_column($sl->fetchAll(), 'instruksi');
    }
    return $rows;
}
function validasiKategori(PDO $pdo, array $in, int $selfId): string {
    $nama = trim((string)($in['nama'] ?? ''));
    if ($nama === '') gagal('Nama kategori wajib diisi.');
    if (panjang($nama) > 50) gagal('Nama kategori maksimal 50 karakter.');
    $st = $pdo->prepare('SELECT COUNT(*) FROM kategori_resep WHERE nama_kategori = ? AND id_kategori <> ?');
    $st->execute([$nama, $selfId]);
    if ($st->fetchColumn() > 0) gagal('Nama kategori sudah ada.');
    return $nama;
}
function validasiResep(PDO $pdo, array $in): array {
    $e = [];
    $nama = trim((string)($in['nama'] ?? ''));
    if ($nama === '') $e['nama'] = 'Nama resep wajib diisi.'; elseif (panjang($nama) > 150) $e['nama'] = 'Nama resep maksimal 150 karakter.';
    $idk = (int)($in['idKategori'] ?? 0);
    $st = $pdo->prepare('SELECT COUNT(*) FROM kategori_resep WHERE id_kategori = ?'); $st->execute([$idk]);
    if (!$st->fetchColumn()) $e['kategori'] = 'Kategori tidak valid.';
    $porsi = filter_var($in['porsi'] ?? null, FILTER_VALIDATE_INT);
    if (!$porsi || $porsi < 1) $e['porsi'] = 'Porsi harus berupa angka lebih dari 0.';
    $waktu = filter_var($in['waktu'] ?? null, FILTER_VALIDATE_INT);
    if (!$waktu || $waktu < 1) $e['waktu'] = 'Waktu harus berupa angka lebih dari 0 menit.';
    $desk = trim((string)($in['deskripsi'] ?? ''));
    if ($desk === '') $e['deskripsi'] = 'Deskripsi wajib diisi.';
    $bahan = [];
    foreach ((array)($in['bahan'] ?? []) as $b) {
        $n = trim((string)($b['nama'] ?? '')); $j = $b['jumlah'] ?? null; $s = trim((string)($b['satuan'] ?? ''));
        if ($n === '' || !is_numeric($j) || $j <= 0 || $j > 999999.99 || $s === '' || panjang($n) > 100 || panjang($s) > 20) {
            $e['bahan'] = 'Setiap bahan harus punya nama, jumlah lebih dari 0, dan satuan.'; break;
        }
        $bahan[] = [$n, (float)$j, $s];
    }
    if (!$bahan && !isset($e['bahan'])) $e['bahan'] = 'Tambahkan minimal satu bahan.';
    $langkah = array_values(array_filter(array_map(fn($l) => trim((string)$l), (array)($in['langkah'] ?? [])), fn($l) => $l !== ''));
    if (!$langkah) $e['langkah'] = 'Tambahkan minimal satu langkah.';
    if ($e) gagal('Data resep belum valid.', 422, $e);
    return [$nama, $idk, $porsi, $waktu, $desk, $bahan, $langkah];
}
function simpanResep(PDO $pdo, int $id, array $in): int {
    [$nama, $idk, $porsi, $waktu, $desk, $bahan, $langkah] = validasiResep($pdo, $in);
    $pdo->beginTransaction();
    try {
        if ($id) {
            $pdo->prepare('UPDATE resep SET id_kategori=?, nama_resep=?, porsi=?, waktu_menit=?, deskripsi=? WHERE id_resep=?')->execute([$idk, $nama, $porsi, $waktu, $desk, $id]);
            $pdo->prepare('DELETE FROM bahan_resep WHERE id_resep=?')->execute([$id]);
            $pdo->prepare('DELETE FROM langkah_resep WHERE id_resep=?')->execute([$id]);
        } else {
            $pdo->prepare('INSERT INTO resep (id_kategori, nama_resep, porsi, waktu_menit, deskripsi) VALUES (?,?,?,?,?)')->execute([$idk, $nama, $porsi, $waktu, $desk]);
            $id = (int)$pdo->lastInsertId();
        }
        $sb = $pdo->prepare('INSERT INTO bahan_resep (id_resep, nama_bahan, jumlah, satuan) VALUES (?,?,?,?)');
        foreach ($bahan as $b) $sb->execute([$id, ...$b]);
        $sl = $pdo->prepare('INSERT INTO langkah_resep (id_resep, nomor_urut, instruksi) VALUES (?,?,?)');
        foreach ($langkah as $i => $l) $sl->execute([$id, $i + 1, $l]);
        $pdo->commit();
    } catch (Throwable $e) { $pdo->rollBack(); throw $e; }
    return $id;
}

/* ---------- Rute ---------- */
try {
    switch ($rute) {
        case 'semua':
            kirim(['kategori' => daftarKategori($pdo), 'resep' => ambilResep($pdo)]);

        case 'kategori':
            if ($metode === 'GET') kirim(daftarKategori($pdo));
            if ($metode === 'POST') {
                $nama = validasiKategori($pdo, $in, 0);
                $pdo->prepare('INSERT INTO kategori_resep (nama_kategori) VALUES (?)')->execute([$nama]);
                kirim(['id' => (int)$pdo->lastInsertId()], 'Kategori berhasil disimpan.', 201);
            }
            if (!$id) gagal('ID kategori tidak ditemukan.', 404);
            if ($metode === 'PUT') {
                $nama = validasiKategori($pdo, $in, $id);
                $pdo->prepare('UPDATE kategori_resep SET nama_kategori=? WHERE id_kategori=?')->execute([$nama, $id]);
                kirim(['id' => $id], 'Kategori berhasil disimpan.');
            }
            if ($metode === 'DELETE') {
                $st = $pdo->prepare('SELECT COUNT(*) FROM resep WHERE id_kategori=?'); $st->execute([$id]);
                if ($n = (int)$st->fetchColumn()) gagal("Kategori masih dipakai oleh $n resep, penghapusan ditolak.", 409);
                $pdo->prepare('DELETE FROM kategori_resep WHERE id_kategori=?')->execute([$id]);
                kirim(null, 'Kategori berhasil dihapus.');
            }
            break;

        case 'resep':
            if ($metode === 'GET') {
                if ($id) { $r = ambilResep($pdo, 'WHERE r.id_resep = ?', [$id]); $r ? kirim($r[0]) : gagal('Data tidak ditemukan.', 404); }
                $q = trim((string)($_GET['q'] ?? '')); $k = (int)($_GET['kategori'] ?? 0);
                $where = 'WHERE 1=1'; $p = [];
                if ($k) { $where .= ' AND r.id_kategori = ?'; $p[] = $k; }
                if ($q !== '') {
                    $where .= " AND (r.nama_resep LIKE ? OR k.nama_kategori LIKE ? OR EXISTS (SELECT 1 FROM bahan_resep b WHERE b.id_resep = r.id_resep AND b.nama_bahan LIKE ?))";
                    array_push($p, like($q), like($q), like($q));
                }
                kirim(ambilResep($pdo, $where, $p));
            }
            if ($metode === 'POST') kirim(['id' => simpanResep($pdo, 0, $in)], 'Resep berhasil disimpan.', 201);
            if (!$id) gagal('ID resep tidak ditemukan.', 404);
            $ada = $pdo->prepare('SELECT COUNT(*) FROM resep WHERE id_resep=?'); $ada->execute([$id]);
            if (!$ada->fetchColumn()) gagal('Data tidak ditemukan.', 404);
            if ($metode === 'PUT') kirim(['id' => simpanResep($pdo, $id, $in)], 'Resep berhasil disimpan.');
            if ($metode === 'DELETE') { $pdo->prepare('DELETE FROM resep WHERE id_resep=?')->execute([$id]); kirim(null, 'Resep berhasil dihapus.'); }
            break;

        case 'favorit':
            if ($metode !== 'POST' || !$id) gagal('Permintaan tidak valid.', 400);
            $pdo->prepare('UPDATE resep SET favorit = NOT favorit WHERE id_resep=?')->execute([$id]);
            $st = $pdo->prepare('SELECT favorit FROM resep WHERE id_resep=?'); $st->execute([$id]);
            $f = $st->fetchColumn(); if ($f === false) gagal('Data tidak ditemukan.', 404);
            kirim(['favorit' => (bool)$f], $f ? 'Resep ditandai sebagai favorit.' : 'Resep dihapus dari favorit.');

        case 'rekap':
            $k = (int)($_GET['kategori'] ?? 0); $w = (int)($_GET['waktu'] ?? 0);
            $f = 'WHERE 1=1'; $p = [];
            if ($k) { $f .= ' AND r.id_kategori = ?'; $p[] = $k; }
            if ($w) { $f .= ' AND r.waktu_menit <= ?'; $p[] = $w; }
            $st = $pdo->prepare("SELECT k.id_kategori id, k.nama_kategori nama, COUNT(r.id_resep) jumlah FROM kategori_resep k
                LEFT JOIN resep r ON r.id_kategori = k.id_kategori" . ($w ? ' AND r.waktu_menit <= ' . $w : '') . ($k ? ' WHERE k.id_kategori = ' . $k : '') . ' GROUP BY k.id_kategori, k.nama_kategori ORDER BY k.id_kategori');
            $st->execute();
            $per = array_map(fn($x) => ['id' => (int)$x['id'], 'nama' => $x['nama'], 'jumlah' => (int)$x['jumlah']], $st->fetchAll());
            $daftar = array_map(fn($r) => ['id' => $r['id'], 'idKategori' => $r['idKategori'], 'nama' => $r['nama'], 'waktu' => $r['waktu'], 'favorit' => $r['favorit']], ambilResep($pdo, $f, $p));
            $fav = array_values(array_filter($daftar, fn($r) => $r['favorit']));
            kirim(['total' => count($daftar), 'totalFavorit' => count($fav), 'perKategori' => $per, 'daftar' => $daftar, 'favorit' => $fav]);
    }
    gagal('Rute tidak ditemukan.', 404);
} catch (PDOException $e) {
    gagal('Terjadi kesalahan pada basis data.', 500);
}