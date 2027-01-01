/*
 * Aplikasi    : PCP Freelance
 * File        : js/login.js
 * Version     : 1.0.0
 * Update      : 2027-01-01
 * Spreadsheet : freelance fee data (lewat API Apps Script)
 * Isi         : Proses login.
 */

// --- Sudah login? langsung ke dashboard ---
var s = ambilSesi();
if (s && (!s.idleMenit || Date.now() - Number(localStorage.getItem(KUNCI_AKTIF) || 0) < s.idleMenit * 60000)) {
  location.replace(halamanAwal(s.role));
}
// --- selesai: cek sesi ---

// --- Elemen ---
function $(id) { return document.getElementById(id); }
$('lihat').onchange = function () { $('password').type = this.checked ? 'text' : 'password'; };
// Ganti username = sembunyikan lagi kolom password
$('username').oninput = function () { $('bagianPassword').hidden = true; $('password').value = ''; $('pesan').textContent = ''; };
// --- selesai: elemen ---

// --- Kirim form ---
$('form').onsubmit = function (e) {
  e.preventDefault();
  hapusSesi();
  $('pesan').textContent = '';
  $('masuk').disabled = true;
  $('masuk').textContent = 'Memeriksa...';
  function siap() { $('masuk').disabled = false; $('masuk').textContent = 'Masuk'; }
  api('login', { username: $('username').value.trim(), password: $('password').value }).then(function (d) {
    if (d.perluPassword) {
      siap();
      $('bagianPassword').hidden = false;
      $('password').focus();
      return;
    }
    simpanSesi(d);
    location.replace(halamanAwal(d.role));
  }).catch(function (err) { siap(); $('pesan').textContent = err.message; });
};
// --- selesai: kirim form ---

/* RIWAYAT VERSI (Debug Mode): 1.0.0 - 2027-01-01 - Versi pertama. */
