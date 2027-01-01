/*
 * Aplikasi    : PCP Freelance
 * File        : js/api.js
 * Version     : 1.0.0
 * Update      : 2027-01-01
 * Spreadsheet : freelance fee data (lewat API Apps Script)
 * Isi         : Panggil API, simpan sesi, keluar otomatis, format angka. Hati-hati diedit.
 */

// --- Sesi tersimpan di perangkat ---
var KUNCI_SESI = 'pcp_sesi', KUNCI_AKTIF = 'pcp_aktif';
function ambilSesi() { try { return JSON.parse(localStorage.getItem(KUNCI_SESI)); } catch (e) { return null; } }
function simpanSesi(s) { localStorage.setItem(KUNCI_SESI, JSON.stringify(s)); localStorage.setItem(KUNCI_AKTIF, Date.now()); }
function hapusSesi() { localStorage.removeItem(KUNCI_SESI); localStorage.removeItem(KUNCI_AKTIF); }
function halamanAwal(role) { return role === 'FREELANCE' ? 'freelance.html' : 'dashboard.html'; }
// --- selesai: sesi ---

// --- Panggil backend (text/plain agar tidak kena CORS preflight) ---
function api(action, data) {
  var s = ambilSesi();
  var isi = Object.assign({ action: action, token: s && s.token }, data || {});
  return fetch(API_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(isi) })
    .then(function (r) { return r.json(); })
    .catch(function () { throw new Error('Tidak bisa terhubung ke server. Periksa internet.'); })
    .then(function (h) {
      if (h.ok) return h.data;
      if (h.kode === 'SESI') { hapusSesi(); location.replace('index.html'); }
      throw new Error(h.pesan);
    });
}
// --- selesai: api ---

// --- Keluar ---
function keluar() {
  var selesai = function () { hapusSesi(); location.replace('index.html'); };
  api('logout').then(selesai, selesai);
}
// --- selesai: keluar ---

// --- Keluar otomatis bila tidak digunakan (Owner/Admin) ---
function pantauAktivitas(menit) {
  if (!menit) return;
  var batas = menit * 60000, pingTerakhir = Date.now(), tirai = null, sedangKeluar = false;
  function diam() { return Date.now() - Number(localStorage.getItem(KUNCI_AKTIF) || 0); }
  function ping() { pingTerakhir = Date.now(); api('ping').catch(function () {}); }
  function aktif() {
    if (sedangKeluar || tirai) return;
    if (diam() >= batas) { periksa(); return; }
    localStorage.setItem(KUNCI_AKTIF, Date.now());
  }
  function tutup() { if (tirai) { tirai.remove(); tirai = null; } }
  function peringatan() {
    if (tirai) return;
    tirai = document.createElement('div');
    tirai.className = 'tirai';
    tirai.innerHTML = '<div><p>Anda akan keluar otomatis dalam 1 menit.</p><button>Tetap masuk</button></div>';
    tirai.querySelector('button').onclick = function () { tutup(); aktif(); ping(); };
    document.body.appendChild(tirai);
  }
  function periksa() {
    if (sedangKeluar) return;
    if (!ambilSesi()) { location.replace('index.html'); return; }
    var d = diam();
    if (d >= batas) { sedangKeluar = true; keluar(); return; }
    if (d >= batas - 60000) { peringatan(); return; }
    tutup();
    // Beri tahu server bila ada aktivitas sejak ping terakhir
    if (Date.now() - d > pingTerakhir && Date.now() - pingTerakhir > 60000) ping();
  }
  ['pointerdown', 'keydown', 'input', 'touchstart', 'scroll'].forEach(function (n) { document.addEventListener(n, aktif, { passive: true }); });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) periksa(); });
  setInterval(periksa, 10000);
  periksa();
}
// --- selesai: keluar otomatis ---

// --- Buka halaman yang wajib login ---
function wajibLogin(roles) {
  var s = ambilSesi();
  if (!s) { location.replace('index.html'); return null; }
  if (roles.indexOf(s.role) < 0) { location.replace(halamanAwal(s.role)); return null; }
  if (s.idleMenit && Date.now() - Number(localStorage.getItem(KUNCI_AKTIF) || 0) >= s.idleMenit * 60000) { keluar(); return null; }
  document.getElementById('nama').textContent = s.nama + ' (' + s.role + ')';
  document.getElementById('keluar').onclick = keluar;
  pantauAktivitas(s.idleMenit);
  return s;
}
// --- selesai: wajibLogin ---

// --- Format tampilan ---
function rupiah(n) { return 'Rp' + Number(n || 0).toLocaleString('id-ID', { maximumFractionDigits: 2 }); }
function namaBulan(p) {
  return new Date(p + '-01T00:00:00').toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
}
function buatKartu(daftar) {
  var wadah = document.getElementById('kartu');
  wadah.textContent = '';
  daftar.forEach(function (k) {
    var el = document.createElement('div');
    el.className = 'kartu';
    el.appendChild(document.createElement('span')).textContent = k[0];
    el.appendChild(document.createElement('b')).textContent = k[1];
    wadah.appendChild(el);
  });
}
function isiTabel(baris, jumlahKolom) {
  var tb = document.getElementById('bulanan');
  tb.textContent = '';
  if (!baris.length) {
    var sel = tb.insertRow().insertCell();
    sel.colSpan = jumlahKolom;
    sel.textContent = 'Belum ada data.';
    return;
  }
  baris.forEach(function (b) {
    var tr = tb.insertRow();
    b.forEach(function (v) { tr.insertCell().textContent = v; });
  });
}
// --- selesai: format ---

/* RIWAYAT VERSI (Debug Mode): 1.0.0 - 2027-01-01 - Versi pertama. */
