/*
 * Aplikasi    : PCP Freelance
 * File        : js/detail.js
 * Version     : 1.0.0
 * Update      : 2027-01-02
 * Spreadsheet : freelance fee data (lewat API)
 * Isi         : Rincian satu freelance dan pembayaran bulanan.
 */

var idFreelance = new URLSearchParams(location.search).get('id');
var STATUS = { BELUM_DIBAYAR: 'Belum dibayar', SEBAGIAN: 'Sebagian', LUNAS: 'Lunas', LEBIH_BAYAR: 'Lebih bayar' };

// --- Muat semua data ---
function muat(pesanSukses) {
  api('dashboardFreelance', { freelance_id: idFreelance }).then(function (d) {
    var t = d.total;
    $('judul').textContent = d.freelance.nama + ' (' + d.freelance.status + ')';
    buatKartu([['Total kunjungan', t.kunjungan], ['Total armada', t.armada], ['Total belanja', rupiah(t.belanja)],
      ['Total fee', rupiah(t.fee)], ['Sudah dibayar', rupiah(t.dibayar)], ['Belum dibayar', rupiah(t.belumDibayar)]]
      .concat(t.lebihBayar ? [['Lebih bayar', rupiah(t.lebihBayar)]] : []));
    // Rekap bulanan
    isiTabel(d.bulanan.slice().reverse().map(function (b) {
      var sisa = b.belumDibayar - b.lebihBayar;
      var aksi = sisa > 0 ? tombol('Bayar sisa', function () {
        bayar(b.periode, { jenis: 'BULANAN', freelance_id: idFreelance, periode: b.periode },
          'Bayar ' + rupiah(sisa) + ' untuk ' + namaBulan(b.periode) + '?', muat);
      }, 'hijau') : '';
      return [namaBulan(b.periode), b.kunjungan, rupiah(b.belanja), rupiah(b.fee), rupiah(b.dibayar), rupiah(sisa), STATUS[b.status], aksi];
    }), 8);
    // Pembayaran
    isiTabel(d.pembayaran.slice().reverse().map(function (p) {
      var aktif = p.status === 'AKTIF';
      return [p.tanggal_bayar, p.pembayaran_id, namaBulan(p.periode), p.jenis + (p.transaksi_id ? ' ' + p.transaksi_id : ''),
        rupiah(p.nominal_dibayar), aktif ? 'Aktif' : 'BATAL: ' + p.alasan_batal,
        aktif ? tombol('Batal', function () { batalkan('batalPembayaran', { pembayaran_id: p.pembayaran_id }, p.pembayaran_id, muat); }, 'merah') : ''];
    }), 7, 'pembayaran');
    // Transaksi
    isiTabel(d.transaksi.sort(function (a, b) { return b.tanggal.localeCompare(a.tanggal); }).map(function (x) {
      return [x.tanggal, x.transaksi_id, x.nama_po, x.bb + x.bk + x.elf_hiace + x.angkot, rupiah(x.total_belanja), rupiah(x.fee),
        x.status === 'AKTIF' ? 'Aktif' : 'BATAL: ' + x.alasan_batal];
    }), 7, 'transaksi');
    info(typeof pesanSukses === 'string' ? pesanSukses : '');
  }).catch(galat);
}
// --- selesai: muat ---

// --- Mulai ---
if (wajibLogin(['OWNER', 'ADMIN'])) {
  if (!idFreelance) location.replace('data-freelance.html'); else muat();
}
// --- selesai: mulai ---

/* RIWAYAT VERSI (Debug Mode): 1.0.0 - 2027-01-02 - Versi pertama. */
