/*
 * Aplikasi    : PCP Freelance
 * File        : js/transaksi.js
 * Version     : 1.2.0
 * Update      : 2027-01-02
 * Spreadsheet : freelance fee data (sheet TRANSAKSI, lewat API)
 * Isi         : Input transaksi baru dan edit transaksi (?edit=ID).
 * Hati-hati   : idKirim mencegah data tersimpan dua kali.
 */

// --- Bantuan ---
function hariIni() { return new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' }); }
function angkaTotal() { return Number($('total').value.replace(/\D/g, '')); }
var ARMADA = ['bb', 'bk', 'elf_hiace', 'angkot'];
var idKirim, idEdit = new URLSearchParams(location.search).get('edit'), persen = 2;
// --- selesai: bantuan ---

// --- Perkiraan fee ---
function hitung() {
  $('fee').previousSibling.textContent = 'Perkiraan fee ' + persen + '%: ';
  $('fee').textContent = rupiah(Math.round(angkaTotal() * persen) / 100);
}
// --- selesai: hitung ---

// --- Kosongkan form ---
function kosongkan() {
  $('form').reset();
  $('tanggal').value = $('tanggal').max = hariIni();
  hitung();
}
// --- selesai: kosongkan ---

// --- Muat freelance, persen fee, dan data yang diedit ---
function muat() {
  Promise.all([api('daftarFreelance'), api('ambilSetting'),
    idEdit ? api('daftarTransaksi', { transaksi_id: idEdit }) : []]).then(function (h) {
    var pilih = $('freelance'), t = h[2][0];
    pilih.textContent = '';
    pilih.add(new Option('Pilih freelance', ''));
    h[0].filter(function (f) { return f.status === 'AKTIF'; })
      .forEach(function (f) { pilih.add(new Option(f.nama, f.freelance_id)); });
    persen = h[1].PERSEN_FEE;
    if (idEdit) {
      if (!t || t.status !== 'AKTIF') { info('Transaksi tidak ditemukan atau sudah batal.', true); $('simpan').disabled = true; return; }
      persen = t.persen_fee;
      $('tanggal').value = t.tanggal;
      pilih.value = t.freelance_id;
      $('nama_po').value = t.nama_po;
      ARMADA.forEach(function (k) { $(k).value = t[k]; });
      $('total').value = t.total_belanja.toLocaleString('id-ID');
      $('simpan').disabled = false;
    }
    hitung();
  }).catch(galat);
}
// --- selesai: muat ---

// --- Mulai halaman ---
if (wajibLogin(['OWNER', 'ADMIN'])) {
  idKirim = idBaru();
  kosongkan();
  if (idEdit) {
    document.querySelector('.panel h2').textContent = 'Edit ' + idEdit;
    $('simpan').textContent = 'Simpan perubahan';
    $('simpan').disabled = true;
  }
  muat();

  // Titik ribuan saat mengetik
  $('total').oninput = function () {
    var n = angkaTotal();
    this.value = n ? n.toLocaleString('id-ID') : '';
    hitung();
  };

  // Simpan
  $('form').onsubmit = function (e) {
    e.preventDefault();
    $('pesan').textContent = $('sukses').textContent = '';
    if (angkaTotal() <= 0) { info('Total belanja harus lebih dari 0.', true); return; }
    var data = { tanggal: $('tanggal').value, freelance_id: $('freelance').value,
      nama_po: $('nama_po').value.trim(), total_belanja: angkaTotal() };
    ARMADA.forEach(function (k) { data[k] = Number($(k).value || 0); });
    if (idEdit) data.transaksi_id = idEdit; else data.request_id = idKirim;
    var nama = $('freelance').selectedOptions[0].text, label = $('simpan').textContent;
    $('simpan').disabled = true;
    $('simpan').textContent = 'Menyimpan...';
    function siap() { $('simpan').disabled = false; $('simpan').textContent = label; }
    api(idEdit ? 'ubahTransaksi' : 'tambahTransaksi', data).then(function (h) {
      siap();
      if (idEdit) { alert(h.transaksi_id + ' diperbarui.'); location.href = 'daftar.html'; return; }
      kosongkan();
      idKirim = idBaru();
      $('sukses').textContent = (h.duplikat ? 'Sudah tersimpan sebelumnya: ' : 'Tersimpan: ') +
        h.transaksi_id + ', ' + nama + ', fee ' + rupiah(h.fee);
    }).catch(function (err) { siap(); $('pesan').className = 'pesan'; $('pesan').textContent = err.message; });
  };
}
// --- selesai: mulai ---

/* RIWAYAT VERSI (Debug Mode): 1.0.0 - 2027-01-01 - Versi pertama. | 1.1.0 - 2027-01-01 - Armada menjadi BB, BK, Elf/Hiace, Angkot. | 1.2.0 - 2027-01-02 - Edit transaksi, persen fee dari pengaturan. */
