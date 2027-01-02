/*
 * Aplikasi    : PCP Freelance
 * File        : js/pengaturan.js
 * Version     : 1.0.0
 * Update      : 2027-01-02
 * Spreadsheet : freelance fee data (lewat API)
 * Isi         : Ubah aturan aplikasi dan akun Owner/Admin.
 */

var KUNCI = ['PERSEN_FEE', 'KELIPATAN_BULAT', 'IDLE_MENIT_ADMIN', 'SESI_HARI'], lama = {}, idPilih = '';

// --- Selesai menyimpan ---
function lapor(teks, salah) { info(teks, salah); window.scrollTo(0, 0); }
// --- selesai: lapor ---

// --- Muat pengaturan dan akun ---
function muatSetting() {
  api('ambilSetting').then(function (d) { lama = d; KUNCI.forEach(function (k) { $(k).value = d[k]; }); }).catch(galat);
}
function isiForm(u) {
  $('formAkun').reset();
  idPilih = u ? u.user_id : '';
  $('judul').textContent = u ? 'Ubah akun ' + u.username : 'Tambah akun';
  if (u) {
    $('username').value = u.username; $('namaa').value = u.nama; $('role').value = u.role; $('status').value = u.status;
    $('judul').scrollIntoView();
  }
}
function muatAkun() {
  api('daftarUser').then(function (list) {
    isiTabel(list.map(function (u) {
      return [u.username, u.nama, u.role, u.status, tombol('Ubah', function () { isiForm(u); })];
    }), 5, 'isi');
  }).catch(galat);
}
// --- selesai: muat ---

// --- Mulai ---
if (wajibLogin(['OWNER'])) {
  muatSetting();
  muatAkun();
  $('baru').onclick = function () { isiForm(null); };

  // Simpan hanya nilai yang berubah, satu per satu
  $('formSetting').onsubmit = function (e) {
    e.preventDefault();
    var ubah = KUNCI.filter(function (k) { return Number($(k).value) !== lama[k]; });
    if (!ubah.length) { lapor('Tidak ada yang berubah.'); return; }
    if (ubah.indexOf('KELIPATAN_BULAT') >= 0 &&
        !confirm('Mengubah pembulatan juga mengubah hitungan fee bulan-bulan sebelumnya. Lanjutkan?')) return;
    ubah.reduce(function (antre, k) {
      return antre.then(function () { return api('simpanSetting', { kunci: k, nilai: Number($(k).value) }); });
    }, Promise.resolve()).then(function () { lapor('Pengaturan tersimpan.'); muatSetting(); })
      .catch(function (err) { lapor(err.message, true); muatSetting(); });
  };

  $('formAkun').onsubmit = function (e) {
    e.preventDefault();
    api('simpanUser', { user_id: idPilih, username: $('username').value, nama: $('namaa').value,
      role: $('role').value, status: $('status').value, password: $('password').value })
      .then(function () { isiForm(null); lapor('Akun tersimpan.'); muatAkun(); })
      .catch(function (err) { lapor(err.message, true); });
  };
}
// --- selesai: mulai ---

/* RIWAYAT VERSI (Debug Mode): 1.0.0 - 2027-01-02 - Versi pertama. */
