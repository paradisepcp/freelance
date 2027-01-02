/*
 * Aplikasi    : PCP Freelance
 * File        : js/daftar.js
 * Version     : 1.0.0
 * Update      : 2027-01-02
 * Spreadsheet : freelance fee data (lewat API)
 * Isi         : Muat, saring, batalkan, bayar, dan lihat riwayat transaksi.
 */

var semua = [];

// --- Tampilkan sesuai filter freelance ---
function tampil() {
  var f = $('freelance').value;
  var list = semua.filter(function (t) { return !f || t.freelance_id === f; })
    .sort(function (a, b) { return (b.tanggal + b.transaksi_id).localeCompare(a.tanggal + a.transaksi_id); });
  isiTabel(list.map(function (t) {
    var aksi = [];
    if (t.status === 'AKTIF') {
      aksi.push(tautan('Edit', 'transaksi.html?edit=' + t.transaksi_id));
      if (!t.dibayar_langsung) aksi.push(tombol('Bayar', function () {
        bayar(t.transaksi_id, { jenis: 'LANGSUNG', transaksi_id: t.transaksi_id },
          'Bayar langsung fee ' + t.transaksi_id + ' (' + t.nama_freelance + ')?\nFee ' + rupiah(t.fee) + ', dibulatkan ke bawah.', muat);
      }, 'hijau'));
      aksi.push(tombol('Batal', function () { batalkan('batalTransaksi', { transaksi_id: t.transaksi_id }, t.transaksi_id, muat); }, 'merah'));
    }
    aksi.push(tombol('Riwayat', function () { riwayat(t.transaksi_id); }));
    var status = t.status === 'BATAL' ? 'BATAL: ' + t.alasan_batal : (t.dibayar_langsung ? 'Dibayar langsung' : 'Aktif');
    return [t.tanggal, t.transaksi_id, t.nama_freelance, t.nama_po, t.bb, t.bk, t.elf_hiace, t.angkot,
      rupiah(t.total_belanja), rupiah(t.fee), status, kelompokTombol(aksi)];
  }), 12, 'isi');
  Array.prototype.forEach.call($('isi').rows, function (tr, i) { if (list[i] && list[i].status === 'BATAL') tr.className = 'batal'; });
}
// --- selesai: tampil ---

// --- Muat data satu bulan ---
function muat(pesanSukses) {
  $('riwayat').textContent = '';
  api('daftarTransaksi', { periode: $('periode').value }).then(function (d) {
    semua = d;
    tampil();
    info(typeof pesanSukses === 'string' ? pesanSukses : '');
  }).catch(galat);
}
// --- selesai: muat ---

// --- Riwayat perubahan ---
function riwayat(id) {
  api('riwayat', { target_id: id }).then(function (list) {
    var label = ['tanggal', 'freelance_id', 'nama_po', 'bb', 'bk', 'elf_hiace', 'angkot', 'total_belanja', 'fee', 'status', 'alasan_batal'];
    var teks = list.map(function (l) {
      var lama = l.data_lama ? JSON.parse(l.data_lama) : null, baru = l.data_baru ? JSON.parse(l.data_baru) : {};
      var ubah = lama ? label.filter(function (k) { return String(lama[k] || '') !== String(baru[k] || ''); })
        .map(function (k) { return '  ' + k + ': ' + (lama[k] || '-') + ' -> ' + (baru[k] || '-'); }).join('\n') : '';
      return l.waktu.slice(0, 16).replace('T', ' ') + '  ' + l.aksi + '  oleh ' + l.oleh + (ubah ? '\n' + ubah : '');
    }).join('\n\n');
    $('riwayat').textContent = 'Riwayat ' + id + '\n\n' + (teks || 'Belum ada riwayat.');
    $('riwayat').scrollIntoView();
  }).catch(galat);
}
// --- selesai: riwayat ---

// --- Mulai ---
if (wajibLogin(['OWNER', 'ADMIN'])) {
  $('periode').value = bulanIni();
  $('periode').onchange = function () { if (this.value) muat(); };
  $('freelance').onchange = tampil;
  $('freelance').add(new Option('Semua freelance', ''));
  api('daftarFreelance').then(function (l) {
    l.forEach(function (f) { $('freelance').add(new Option(f.nama, f.freelance_id)); });
  }).catch(galat);
  muat();
}
// --- selesai: mulai ---

/* RIWAYAT VERSI (Debug Mode): 1.0.0 - 2027-01-02 - Versi pertama. */
