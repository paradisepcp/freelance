/*
 * Aplikasi    : PCP Freelance
 * File        : js/data-freelance.js
 * Version     : 1.0.0
 * Update      : 2027-01-02
 * Spreadsheet : freelance fee data (lewat API)
 * Isi         : Kelola data freelance.
 */

var idPilih = '';

// --- Isi form ---
function isiForm(f) {
  $('form').reset();
  idPilih = f ? f.freelance_id : '';
  $('judul').textContent = f ? 'Ubah ' + f.nama : 'Tambah freelance';
  if (f) { $('namaf').value = f.nama; $('username').value = f.username; $('status').value = f.status; $('judul').scrollIntoView(); }
}
// --- selesai: isiForm ---

// --- Muat daftar ---
function muat() {
  api('daftarFreelance').then(function (list) {
    isiTabel(list.map(function (f) {
      return [f.nama, f.username, f.status, kelompokTombol([
        tautan('Rincian & bayar', 'detail.html?id=' + f.freelance_id),
        tombol('Ubah', function () { isiForm(f); })])];
    }), 4, 'isi');
  }).catch(galat);
}
// --- selesai: muat ---

// --- Mulai ---
if (wajibLogin(['OWNER', 'ADMIN'])) {
  muat();
  $('baru').onclick = function () { isiForm(null); };
  $('form').onsubmit = function (e) {
    e.preventDefault();
    $('simpan').disabled = true;
    api('simpanFreelance', { freelance_id: idPilih, nama: $('namaf').value, username: $('username').value, status: $('status').value })
      .then(function () { $('simpan').disabled = false; isiForm(null); info('Data freelance tersimpan.'); muat(); window.scrollTo(0, 0); })
      .catch(function (err) { $('simpan').disabled = false; galat(err); window.scrollTo(0, 0); });
  };
}
// --- selesai: mulai ---

/* RIWAYAT VERSI (Debug Mode): 1.0.0 - 2027-01-02 - Versi pertama. */
