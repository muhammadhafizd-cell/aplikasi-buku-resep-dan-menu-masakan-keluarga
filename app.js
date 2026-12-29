'use strict';
/* Buku Resep dan Menu Masakan Keluarga - front-end (HTML, CSS, JavaScript)
   Data diambil dan disimpan lewat back-end PHP + MySQL (api.php). */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const WARNA = ['#5a8266', '#c26d5a', '#5d7ea3', '#8c6f96', '#b88b4a'];

/* ---------- Data (dari back-end) ---------- */
let db = { kategori: [], resep: [] }, q = '', fk = '', rk = '', rw = '';
async function api(r, { method = 'GET', id, body, params = {} } = {}) {
  const u = new URL('api.php', location.href); u.searchParams.set('r', r);
  if (id) u.searchParams.set('id', id);
  Object.entries(params).forEach(([k, v]) => { if (v !== '' && v != null) u.searchParams.set(k, v); });
  let res, j;
  try { res = await fetch(u, { method, headers: { 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined }); j = await res.json(); }
  catch (e) { throw new Error('Tidak dapat terhubung ke server. Buka aplikasi lewat http://localhost/ (XAMPP/Laragon) dan pastikan Apache serta MySQL aktif.'); }
  if (!res.ok || !j.ok) throw Object.assign(new Error(j.message || 'Terjadi kesalahan.'), { errors: j.errors });
  return j.data;
}
const muat = async () => { db = await api('semua'); };
const kat = id => db.kategori.find(k => k.id === id);
const jml = id => db.resep.filter(r => r.idKategori === id).length;

/* ---------- Komponen kecil ---------- */
let tt;
function toast(m, ok = true) {
  const t = $('#toast'); t.textContent = m; t.className = 'show' + (ok ? '' : ' bad');
  clearTimeout(tt); tt = setTimeout(() => { t.className = ''; }, 3200);
}
function konfirmasi(teks) {
  return new Promise(res => {
    const d = $('#dlg'); $('#dlgText').textContent = teks; d.returnValue = '';
    d.onclose = () => res(d.returnValue === 'ok'); d.showModal();
  });
}
const katOpts = (sel, semua) => `<option value="">${semua}</option>` + db.kategori.map(k => `<option value="${k.id}"${String(k.id) === String(sel) ? ' selected' : ''}>${esc(k.nama)}</option>`).join('');
const card = r => `<article class="card rc"><div class="ph" style="background:${WARNA[r.idKategori % 5]}">${esc(r.nama[0])}</div>
  <h3>${esc(r.nama)}</h3><p class="muted">${esc(kat(r.idKategori)?.nama || '-')} | ${r.waktu} menit | ${r.porsi} porsi</p>
  <div class="row"><a class="btn sm" href="#detail/${r.id}">Detail</a>
  <button class="star" data-act="fav" data-id="${r.id}" aria-pressed="${r.favorit}" aria-label="${r.favorit ? 'Hapus dari favorit' : 'Tandai favorit'}">${r.favorit ? '★' : '☆'}</button></div></article>`;
const grid = (list, kosong = 'Data tidak ditemukan.') => list.length ? `<div class="grid g3">${list.map(card).join('')}</div>` : `<p class="empty">${kosong}</p>`;
const tabel = (head, rows, kosong) => rows.length ? `<div class="tbl"><table><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table></div>` : `<p class="empty">${kosong}</p>`;

/* ---------- Halaman ---------- */
function beranda() {
  return `<h1>Beranda</h1><p class="crumb">Beranda</p>
  <h2>Kategori resep</h2>
  <div class="grid g5">${db.kategori.map(k => `<a class="card kat" href="#resep" data-act="fk" data-id="${k.id}"><b>${esc(k.nama)}</b><span class="muted">${jml(k.id)} resep</span></a>`).join('') || '<p class="empty">Belum ada kategori.</p>'}</div>
  <h2>Resep favorit</h2>${grid(db.resep.filter(r => r.favorit), 'Belum ada resep favorit. Tekan ☆ pada resep untuk menandainya.')}`;
}
function kategori() {
  const rows = db.kategori.map((k, i) => [i + 1, esc(k.nama), jml(k.id),
    `<div class="row"><button class="btn sm" data-act="editKat" data-id="${k.id}">Ubah</button><button class="btn sm danger" data-act="hapusKat" data-id="${k.id}">Hapus</button></div>`]);
  return `<h1>Kategori Resep</h1><p class="crumb">Beranda &gt; Kategori</p>
  ${tabel(['No', 'Nama kategori', 'Jumlah resep', 'Aksi'], rows, 'Data tidak ditemukan.')}
  <form id="fkat" class="card" style="max-width:420px;margin-top:18px" novalidate><b id="fkatT">Tambah kategori</b><input type="hidden" id="kid">
  <div class="field" style="margin-top:8px"><label for="knama">Nama kategori *</label><input id="knama" maxlength="50" placeholder="Contoh: Sarapan"><span class="err" id="kerr"></span></div>
  <div class="row"><button class="btn main">Simpan</button><button type="reset" class="btn">Batal</button></div></form>`;
}
async function resep() {
  const list = await api('resep', { params: { q: q.trim(), kategori: fk } });
  return `<div class="head"><div><h1>Daftar Resep</h1><p class="crumb">Beranda &gt; Resep</p></div><a class="btn main" href="#form">+ Tambah Resep</a></div>
  <form id="fcari" class="row" style="margin-bottom:16px"><input id="q" value="${esc(q)}" placeholder="Cari nama resep atau bahan..." aria-label="Kata kunci" style="max-width:300px">
  <select id="fk" aria-label="Kategori" style="max-width:190px">${katOpts(fk, 'Semua kategori')}</select><button class="btn">Cari</button></form>${grid(list)}`;
}
function favorit() {
  return `<h1>Resep Favorit</h1><p class="crumb">Beranda &gt; Favorit</p>${grid(db.resep.filter(r => r.favorit), 'Belum ada resep favorit. Tekan ☆ pada resep untuk menandainya.')}`;
}
function detail(id) {
  const r = db.resep.find(x => x.id == id);
  if (!r) return `<h1>Detail Resep</h1><p class="empty">Data tidak ditemukan.</p><p style="margin-top:12px"><a class="btn" href="#resep">Kembali</a></p>`;
  return `<div class="head"><div><h1>${esc(r.nama)}</h1><p class="crumb">Beranda &gt; Resep &gt; Detail</p></div>
  <button class="btn" data-act="fav" data-id="${r.id}">${r.favorit ? '★ Favorit' : '☆ Tandai favorit'}</button></div>
  <div class="row" style="margin-bottom:12px"><span class="badge">${esc(kat(r.idKategori)?.nama || '-')}</span><span class="muted">Porsi: ${r.porsi}</span><span class="muted">Waktu: ${r.waktu} menit</span></div>
  <div class="card" style="margin-bottom:14px"><b>Deskripsi</b><p class="muted">${esc(r.deskripsi || '-')}</p></div>
  <div class="two" style="align-items:start"><div class="card"><b>Bahan</b>${tabel(['Bahan', 'Jumlah'], r.bahan.map(b => [esc(b.nama), `${esc(b.jumlah)} ${esc(b.satuan)}`]), 'Belum ada bahan.')}</div>
  <div class="card"><b>Langkah memasak</b><ol class="steps" style="margin-top:8px">${r.langkah.map(l => `<li>${esc(l)}</li>`).join('')}</ol></div></div>
  <div class="row" style="margin-top:16px"><a class="btn main" href="#form/${r.id}">Ubah</a><button class="btn danger" data-act="hapusResep" data-id="${r.id}">Hapus</button><a class="btn" href="#resep">Kembali</a></div>`;
}
const bahanRow = b => `<div class="bahan-row"><input class="bn" placeholder="Nama bahan" aria-label="Nama bahan" value="${esc(b.nama)}"><input class="bj" type="number" step="0.01" min="0" placeholder="Jumlah" aria-label="Jumlah" value="${esc(b.jumlah)}"><input class="bs" placeholder="Satuan" aria-label="Satuan" value="${esc(b.satuan)}"><button type="button" class="btn sm danger" data-act="rm" aria-label="Hapus bahan">Hapus</button></div>`;
const langkahRow = t => `<div class="langkah-row"><textarea class="li" rows="2" placeholder="Tulis langkah memasak..." aria-label="Instruksi">${esc(t)}</textarea><span class="row"><button type="button" class="btn sm" data-act="up" aria-label="Naikkan langkah">↑</button><button type="button" class="btn sm" data-act="down" aria-label="Turunkan langkah">↓</button><button type="button" class="btn sm danger" data-act="rm" aria-label="Hapus langkah">Hapus</button></span></div>`;
function form(id) {
  const r = db.resep.find(x => x.id == id) || { nama: '', idKategori: '', porsi: '', waktu: '', deskripsi: '', bahan: [{}], langkah: [''] };
  const ubah = !!r.id, f = (i, l, v, t = 'text', ph = '') => `<div class="field"><label for="${i}">${l} *</label><input id="${i}" type="${t}" ${t === 'number' ? 'min="1"' : ''} value="${esc(v)}" placeholder="${ph}"><span class="err" data-e="${i}"></span></div>`;
  return `<h1>Form Resep</h1><p class="crumb">Beranda &gt; Resep &gt; ${ubah ? 'Ubah Resep' : 'Tambah Resep'}</p>
  <form id="fresep" novalidate data-id="${r.id || ''}"><div class="two">
  ${f('nama', 'Nama resep', r.nama, 'text', 'Contoh: Nasi Goreng Sederhana')}
  <div class="field"><label for="kategori">Kategori *</label><select id="kategori">${katOpts(r.idKategori, 'Pilih kategori')}</select><span class="err" data-e="kategori"></span></div>
  ${f('porsi', 'Porsi', r.porsi, 'number', 'Contoh: 2')}${f('waktu', 'Waktu memasak (menit)', r.waktu, 'number', 'Contoh: 20')}</div>
  <div class="field"><label for="deskripsi">Deskripsi *</label><textarea id="deskripsi" placeholder="Deskripsi singkat resep">${esc(r.deskripsi)}</textarea><span class="err" data-e="deskripsi"></span></div>
  <div class="stack"><div><h2 style="margin-top:0">Bahan</h2><div id="bahan">${r.bahan.map(bahanRow).join('')}</div><span class="err" data-e="bahan"></span><button type="button" class="btn sm" data-act="addBahan">+ Tambah bahan</button></div>
  <div><h2 style="margin-top:0">Langkah memasak</h2><div id="langkah">${r.langkah.map(langkahRow).join('')}</div><span class="err" data-e="langkah"></span><button type="button" class="btn sm" data-act="addLangkah">+ Tambah langkah</button></div></div>
  <div class="row" style="margin-top:22px"><button class="btn main">Simpan</button><a class="btn" href="${ubah ? '#detail/' + r.id : '#resep'}">Batal</a><span class="muted">* wajib diisi</span></div></form>`;
}
async function rekap() {
  const d = await api('rekap', { params: { kategori: rk, waktu: rw } });
  const baris = r => [esc(r.nama), esc(kat(r.idKategori)?.nama || '-'), r.waktu + ' menit'];
  return `<h1>Rekap Resep</h1><p class="crumb">Beranda &gt; Rekap</p>
  <form id="frekap" class="row" style="margin-bottom:14px"><select id="rk" aria-label="Kategori" style="max-width:190px">${katOpts(rk, 'Semua kategori')}</select>
  <select id="rw" aria-label="Waktu memasak" style="max-width:260px"><option value="">Semua waktu memasak</option>${[15, 30, 60].map(m => `<option value="${m}"${String(m) === rw ? ' selected' : ''}>Waktu maksimal ${m} menit</option>`).join('')}</select><button class="btn">Tampilkan</button></form>
  <div><span class="sum">Total resep: ${d.total}</span><span class="sum">Total favorit: ${d.totalFavorit}</span></div>
  <h2>Jumlah resep per kategori</h2><div class="tbl"><table><tr><th>Kategori</th><th>Jumlah resep</th></tr>${d.perKategori.map(k => `<tr><td>${esc(k.nama)}</td><td>${k.jumlah}</td></tr>`).join('')}<tfoot><tr><th>Total</th><th>${d.total}</th></tr></tfoot></table></div>
  <h2>Daftar resep${rw ? ` dengan waktu maksimal ${rw} menit` : ''}</h2>${tabel(['Nama resep', 'Kategori', 'Waktu'], d.daftar.map(baris), 'Data tidak ditemukan.')}
  <h2>Daftar resep favorit</h2>${tabel(['Nama resep', 'Kategori', 'Waktu'], d.favorit.map(baris), 'Data tidak ditemukan.')}`;
}

/* ---------- Routing ---------- */
const PAGES = { beranda, kategori, resep, favorit, detail, form, rekap };
async function route() {
  const [p, a] = (location.hash.slice(1) || 'beranda').split('/');
  try { $('#main').innerHTML = await (PAGES[p] || beranda)(a); }
  catch (e) { $('#main').innerHTML = `<h1>Terjadi kesalahan</h1><p class="empty">${esc(e.message)}</p>`; }
  const aktif = { form: 'resep', detail: 'resep' }[p] || p;
  document.querySelectorAll('#side a').forEach(l => l.classList.toggle('on', l.dataset.p === aktif));
}
addEventListener('hashchange', () => { route(); scrollTo(0, 0); });

/* ---------- Aksi ---------- */
document.addEventListener('click', async e => {
  if (e.target.closest('#side a[data-p=resep]')) { q = ''; fk = ''; $('#gq').value = ''; if (location.hash === '#resep') route(); }
  const b = e.target.closest('[data-act]'); if (!b) return;
  const id = +b.dataset.id, row = b.closest('.bahan-row, .langkah-row');
  try { switch (b.dataset.act) {
    case 'fk': fk = String(id); q = ''; break;
    case 'fav': { const d = await api('favorit', { method: 'POST', id }); await muat(); route();
      toast(d.favorit ? 'Resep ditandai sebagai favorit.' : 'Resep dihapus dari favorit.'); break; }
    case 'hapusResep': if (await konfirmasi('Hapus resep ini beserta bahan dan langkahnya?')) {
      await api('resep', { method: 'DELETE', id }); await muat(); toast('Resep berhasil dihapus.'); location.hash = '#resep'; } break;
    case 'editKat': { const k = kat(id); $('#kid').value = k.id; $('#knama').value = k.nama; $('#fkatT').textContent = 'Ubah kategori'; $('#knama').focus(); break; }
    case 'hapusKat': { const n = jml(id);
      if (n) return toast(`Gagal menghapus. Kategori masih dipakai oleh ${n} resep.`, false);
      if (await konfirmasi('Hapus kategori ini?')) { await api('kategori', { method: 'DELETE', id }); await muat(); route(); toast('Kategori berhasil dihapus.'); } break; }
    case 'addBahan': $('#bahan').insertAdjacentHTML('beforeend', bahanRow({})); break;
    case 'addLangkah': $('#langkah').insertAdjacentHTML('beforeend', langkahRow('')); break;
    case 'rm': row.remove(); break;
    case 'up': if (row.previousElementSibling) row.before(row.previousElementSibling); break;
    case 'down': if (row.nextElementSibling) row.nextElementSibling.after(row); break;
  } } catch (err) { toast(err.message, false); }
});
document.addEventListener('reset', e => { if (e.target.id === 'fkat') setTimeout(() => { $('#fkatT').textContent = 'Tambah kategori'; $('#kerr').textContent = ''; }); });
document.addEventListener('submit', e => {
  const f = e.target;
  if (!['gsearch', 'fcari', 'fresep', 'fkat', 'frekap'].includes(f.id)) return;
  e.preventDefault();
  if (f.id === 'gsearch') { q = $('#gq').value; fk = ''; return location.hash === '#resep' ? route() : (location.hash = '#resep'); }
  if (f.id === 'fcari') { q = $('#q').value; fk = $('#fk').value; return route(); }
  if (f.id === 'frekap') { rk = $('#rk').value; rw = $('#rw').value; return route(); }
  if (f.id === 'fkat') return simpanKat();
  simpanResep(f);
});
function simpanKat() {
  const nama = $('#knama').value.trim(), id = +$('#kid').value;
  const salah = !nama ? 'Nama kategori wajib diisi.' : db.kategori.some(k => k.id !== id && k.nama.toLowerCase() === nama.toLowerCase()) ? 'Nama kategori sudah ada.' : '';
  $('#kerr').textContent = salah;
  if (salah) return toast('Gagal menyimpan kategori. ' + salah, false);
  api('kategori', { method: id ? 'PUT' : 'POST', id, body: { nama } }).then(muat).then(() => { route(); toast('Kategori berhasil disimpan.'); })
    .catch(e => { $('#kerr').textContent = e.message; toast('Gagal menyimpan kategori. ' + e.message, false); });
}
function simpanResep(f) {
  const v = i => f.querySelector('#' + i).value.trim(), err = {};
  if (!v('nama')) err.nama = 'Nama resep wajib diisi.';
  if (!v('kategori')) err.kategori = 'Pilih kategori.';
  if (!(+v('porsi') > 0)) err.porsi = 'Porsi harus lebih dari 0.';
  if (!(+v('waktu') > 0)) err.waktu = 'Waktu harus lebih dari 0 menit.';
  if (!v('deskripsi')) err.deskripsi = 'Deskripsi wajib diisi.';
  const bahan = [...f.querySelectorAll('.bahan-row')].map(r => ({ nama: r.querySelector('.bn').value.trim(), jumlah: r.querySelector('.bj').value.trim(), satuan: r.querySelector('.bs').value.trim() })).filter(b => b.nama || b.jumlah || b.satuan);
  if (!bahan.length) err.bahan = 'Tambahkan minimal satu bahan.';
  else if (bahan.some(b => !b.nama || !(+b.jumlah > 0) || !b.satuan)) err.bahan = 'Setiap bahan harus punya nama, jumlah lebih dari 0, dan satuan.';
  const langkah = [...f.querySelectorAll('.li')].map(t => t.value.trim()).filter(Boolean);
  if (!langkah.length) err.langkah = 'Tambahkan minimal satu langkah.';
  f.querySelectorAll('[data-e]').forEach(s => { s.textContent = err[s.dataset.e] || ''; });
  if (Object.keys(err).length) return toast('Gagal menyimpan. Periksa isian yang bertanda merah.', false);
  const data = { idKategori: +v('kategori'), nama: v('nama'), porsi: +v('porsi'), waktu: +v('waktu'), deskripsi: v('deskripsi'), bahan: bahan.map(b => ({ ...b, jumlah: +b.jumlah })), langkah };
  const eid = f.dataset.id;
  api('resep', { method: eid ? 'PUT' : 'POST', id: eid, body: data })
    .then(async d => { await muat(); toast('Resep berhasil disimpan.'); location.hash = '#detail/' + d.id; })
    .catch(e => { if (e.errors) f.querySelectorAll('[data-e]').forEach(x => { x.textContent = e.errors[x.dataset.e] || ''; }); toast('Gagal menyimpan. ' + e.message, false); });
}
muat().then(route).catch(e => { $('#main').innerHTML = `<h1>Terjadi kesalahan</h1><p class="empty">${esc(e.message)}</p>`; });