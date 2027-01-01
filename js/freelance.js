/*
 * Aplikasi    : PCP Freelance
 * File        : js/freelance.js
 * Version     : 1.0.0
 * Update      : 2027-01-01
 * Spreadsheet : freelance fee data (lewat API Apps Script)
 * Isi         : Isi dashboard pribadi freelance.
 */

// --- Muat data ---
if (wajibLogin(['FREELANCE'])) {
  api('dashboardSaya').then(function (d) {
    document.getElementById('pesan').textContent = '';
    buatKartu([['Total belanja', rupiah(d.totalBelanja)], ['Total fee', rupiah(d.totalFee)]]);
    isiTabel(d.bulanan.slice().reverse().map(function (b) {
      return [namaBulan(b.periode) + (b.sementara ? ' (sementara)' : ''), rupiah(b.belanja), rupiah(b.fee)];
    }), 3);
  }).catch(function (e) { document.getElementById('pesan').textContent = e.message; });
}
// --- selesai: muat data ---

/* RIWAYAT VERSI (Debug Mode): 1.0.0 - 2027-01-01 - Versi pertama. */
