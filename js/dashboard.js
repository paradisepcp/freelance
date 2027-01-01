/*
 * Aplikasi    : PCP Freelance
 * File        : js/dashboard.js
 * Version     : 1.0.0
 * Update      : 2027-01-01
 * Spreadsheet : freelance fee data (lewat API Apps Script)
 * Isi         : Isi dashboard Owner/Admin.
 */

// --- Muat data ---
if (wajibLogin(['OWNER', 'ADMIN'])) {
  api('dashboard').then(function (d) {
    var t = d.total;
    document.getElementById('pesan').textContent = '';
    buatKartu([
      ['Freelance aktif', t.freelanceAktif], ['Total kunjungan', t.kunjungan], ['Total armada', t.armada],
      ['Total belanja', rupiah(t.belanja)], ['Total fee', rupiah(t.fee)], ['Sudah dibayar', rupiah(t.dibayar)],
      ['Belum dibayar', rupiah(t.belumDibayar)]
    ].concat(t.lebihBayar ? [['Lebih bayar', rupiah(t.lebihBayar)]] : []));
    isiTabel(d.bulanan.slice().reverse().map(function (b) {
      return [namaBulan(b.periode), b.kunjungan, b.armada, rupiah(b.belanja), rupiah(b.fee), rupiah(b.dibayar), rupiah(b.belumDibayar)];
    }), 7);
  }).catch(function (e) { document.getElementById('pesan').textContent = e.message; });
}
// --- selesai: muat data ---

/* RIWAYAT VERSI (Debug Mode): 1.0.0 - 2027-01-01 - Versi pertama. */
