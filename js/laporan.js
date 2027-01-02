/*
 * Aplikasi    : PCP Freelance
 * File        : js/laporan.js
 * Version     : 1.0.0
 * Update      : 2027-01-02
 * Spreadsheet : freelance fee data (lewat API)
 * Isi         : Susun laporan, ekspor Excel, cetak.
 */

var data = null, urutan = 0;

// --- Muat dan tampilkan ---
function muat() {
  var nomor = ++urutan;
  data = null;
  $('excel').disabled = $('cetak').disabled = true;
  info('Memuat...');
  api('laporan', { periode: $('periode').value, freelance_id: $('freelance').value }).then(function (d) {
    if (nomor !== urutan) return;
    data = d;
    d.transaksi.sort(function (a, b) { return (a.tanggal + a.transaksi_id).localeCompare(b.tanggal + b.transaksi_id); });
    var jumlah = function (list, k) { return list.reduce(function (a, x) { return a + x[k]; }, 0); };
    var armada = d.transaksi.reduce(function (a, t) { return a + t.bb + t.bk + t.elf_hiace + t.angkot; }, 0);
    $('judul').textContent = 'Laporan ' + namaBulan(d.periode) + ' - ' + $('freelance').selectedOptions[0].text;
    buatKartu([['Kunjungan', d.transaksi.length], ['Armada', armada], ['Total belanja', rupiah(jumlah(d.transaksi, 'total_belanja'))],
      ['Total fee', rupiah(jumlah(d.ringkasan, 'hak'))], ['Dibayar', rupiah(jumlah(d.ringkasan, 'dibayar'))], ['Sisa', rupiah(jumlah(d.ringkasan, 'sisa'))]]);
    isiTabel(d.ringkasan.map(function (r) {
      return [r.nama, rupiah(r.fee), rupiah(r.hak), rupiah(r.dibayar), rupiah(r.sisa), r.status.replace('_', ' ')];
    }), 6, 'ringkasan');
    isiTabel(d.transaksi.map(function (t) {
      return [t.tanggal, t.transaksi_id, t.nama_freelance, t.nama_po, t.bb, t.bk, t.elf_hiace, t.angkot, rupiah(t.total_belanja), rupiah(t.fee)];
    }), 10, 'transaksi');
    $('excel').disabled = $('cetak').disabled = false;
    info('');
  }).catch(galat);
}
// --- selesai: muat ---

// --- Unduh Excel (.xlsx) ---
function excel() {
  if (!window.XLSX) { info('Pustaka Excel gagal dimuat. Periksa internet lalu muat ulang.', true); return; }
  var buku = XLSX.utils.book_new();
  var ringkasan = [['Freelance', 'Fee hitung', 'Fee dibulatkan', 'Dibayar', 'Sisa', 'Status']].concat(
    data.ringkasan.map(function (r) { return [r.nama, r.fee, r.hak, r.dibayar, r.sisa, r.status]; }));
  var trx = [['Tanggal', 'ID', 'Freelance', 'Nama PO', 'BB', 'BK', 'Elf/Hiace', 'Angkot', 'Belanja', 'Fee']].concat(
    data.transaksi.map(function (t) {
      return [t.tanggal, t.transaksi_id, t.nama_freelance, String(t.nama_po), t.bb, t.bk, t.elf_hiace, t.angkot, t.total_belanja, t.fee];
    }));
  [['Ringkasan', ringkasan], ['Transaksi', trx]].forEach(function (s) {
    var lembar = XLSX.utils.aoa_to_sheet(s[1]);
    lembar['!cols'] = s[1][0].map(function () { return { wch: 16 }; });
    XLSX.utils.book_append_sheet(buku, lembar, s[0]);
  });
  var siapa = $('freelance').value ? $('freelance').selectedOptions[0].text.replace(/[^A-Za-z0-9]+/g, '-') : 'Semua';
  XLSX.writeFile(buku, 'Laporan-PCP-' + data.periode + '-' + siapa + '.xlsx');
}
// --- selesai: excel ---

// --- Mulai ---
if (wajibLogin(['OWNER', 'ADMIN'])) {
  $('periode').value = bulanIni();
  $('periode').onchange = function () { if (this.value) muat(); };
  $('freelance').onchange = muat;
  $('excel').onclick = excel;
  $('cetak').onclick = function () { window.print(); };
  $('freelance').add(new Option('Semua freelance', ''));
  api('daftarFreelance').then(function (l) {
    l.forEach(function (f) { $('freelance').add(new Option(f.nama, f.freelance_id)); });
  }).catch(galat);
  muat();
}
// --- selesai: mulai ---

/* RIWAYAT VERSI (Debug Mode): 1.0.0 - 2027-01-02 - Versi pertama. */
