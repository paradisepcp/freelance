/*
 * Aplikasi    : PCP Freelance
 * File        : js/transaksi.js
 * Version     : 1.1.0
 * Update      : 2027-01-01
 * Spreadsheet : freelance fee data (sheet TRANSAKSI, lewat API)
 * Isi         : Isi dropdown, hitung perkiraan fee, simpan transaksi.
 * Hati-hati   : idKirim mencegah data tersimpan dua kali.
 */

// --- Bantuan ---
function $(id) { return document.getElementById(id); }
function hariIni() { return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' }); }
function angkaTotal() { return Number($('total').value.replace(/\D/g, '')); }
function idBaru() { return Date.now() + '-' + Math.random().toString(36).slice(2); }
var idKirim = idBaru();
// --- selesai: bantuan ---

// --- Muat daftar freelance aktif ---
function muatFreelance() {
  api('daftarFreelance').then(function (list) {
    var pilih = $('freelance');
    pilih.textContent = '';
    pilih.add(new Option('Pilih freelance', ''));
    list.filter(function (f) { return f.status === 'AKTIF'; })
      .forEach(function (f) { pilih.add(new Option(f.nama, f.freelance_id)); });
  }).catch(function (e) { $('pesan').textContent = e.message; });
}
// --- selesai: muatFreelance ---

// --- Kosongkan form setelah tersimpan ---
function kosongkan() {
  $('form').reset();
  $('tanggal').value = $('tanggal').max = hariIni();
  $('fee').textContent = rupiah(0);
}
// --- selesai: kosongkan ---

// --- Mulai halaman ---
if (wajibLogin(['OWNER', 'ADMIN'])) {
  kosongkan();
  muatFreelance();

  // Titik ribuan dan perkiraan fee saat mengetik
  $('total').oninput = function () {
    var n = angkaTotal();
    this.value = n ? n.toLocaleString('id-ID') : '';
    $('fee').textContent = rupiah(Math.round(n * 2) / 100);
  };

  // Simpan
  $('form').onsubmit = function (e) {
    e.preventDefault();
    $('pesan').textContent = $('sukses').textContent = '';
    if (angkaTotal() <= 0) { $('pesan').textContent = 'Total belanja harus lebih dari 0.'; return; }
    var data = { request_id: idKirim, tanggal: $('tanggal').value, freelance_id: $('freelance').value,
      nama_po: $('nama_po').value.trim(), total_belanja: angkaTotal() };
    ['bb', 'bk', 'elf_hiace', 'angkot'].forEach(function (k) { data[k] = Number($(k).value || 0); });
    var nama = $('freelance').selectedOptions[0].text;
    $('simpan').disabled = true;
    $('simpan').textContent = 'Menyimpan...';
    function siap() { $('simpan').disabled = false; $('simpan').textContent = 'Simpan transaksi'; }
    api('tambahTransaksi', data).then(function (h) {
      siap();
      kosongkan();
      idKirim = idBaru();
      $('sukses').textContent = (h.duplikat ? 'Sudah tersimpan sebelumnya: ' : 'Tersimpan: ') +
        h.transaksi_id + ', ' + nama + ', fee ' + rupiah(h.fee);
    }).catch(function (err) { siap(); $('pesan').textContent = err.message; });
  };
}
// --- selesai: mulai ---

/* RIWAYAT VERSI (Debug Mode): 1.0.0 - 2027-01-01 - Versi pertama. | 1.1.0 - 2027-01-01 - Armada menjadi BB, BK, Elf/Hiace, Angkot. */
