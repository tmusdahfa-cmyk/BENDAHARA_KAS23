(function (global) {
  'use strict';

  const TARGET_PER_BULAN = 30000;
  const TOTAL_BULAN = 36;
  const TOTAL_KAS_SANTRI = TARGET_PER_BULAN * TOTAL_BULAN;
  const MOCK_ADMIN_PASSWORD = 'dev123';

  const MONTH_SHORT_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

  function createDummyReceiptDataUri(pengirim, santri, nominal) {
    const safeText = (v) => String(v || '').replace(/[<>&"']/g, '');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="240" viewBox="0 0 420 240">` +
      `<rect width="420" height="240" rx="12" fill="#f8fafc" stroke="#cbd5e1"/>` +
      `<rect width="420" height="48" rx="12" fill="#0b2e20"/>` +
      `<text x="20" y="30" fill="#84cc16" font-family="sans-serif" font-size="16" font-weight="bold">BUKTI TRANSFER DUMMY (MOCK)</text>` +
      `<text x="20" y="84" fill="#334155" font-family="sans-serif" font-size="13">Pengirim: ${safeText(pengirim)}</text>` +
      `<text x="20" y="112" fill="#334155" font-family="sans-serif" font-size="13">Santri: ${safeText(santri)}</text>` +
      `<text x="20" y="144" fill="#166534" font-family="sans-serif" font-size="18" font-weight="bold">Nominal: Rp ${Number(nominal || 0).toLocaleString('id-ID')}</text>` +
      `<text x="20" y="196" fill="#64748b" font-family="sans-serif" font-size="11">Data simulasi lokal — tidak terhubung ke Google Drive / Sheets produksi</text>` +
      `</svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function createInitialState() {
    const santriSeed = [
      { nama: 'Ahmad Fauzan', kelas: 'SLTP A', sudahDibayar: 720000, keterangan: 'Aktif' },
      { nama: 'Bilal Pratama', kelas: 'SLTP A', sudahDibayar: 1080000, keterangan: 'Lunas' },
      { nama: 'Dzaki Mubarak', kelas: 'SLTP A', sudahDibayar: 450000, keterangan: 'Aktif' },
      { nama: 'Muhammad Rizky', kelas: 'SLTP B', sudahDibayar: 600000, keterangan: 'Aktif' },
      { nama: 'Umar Syarif', kelas: 'SLTP B', sudahDibayar: 900000, keterangan: 'Aktif' },
      { nama: 'Fajar Nugroho', kelas: 'SLTP C', sudahDibayar: 330000, keterangan: 'Aktif' },
      { nama: 'Hasan Basri', kelas: 'SLTP C', sudahDibayar: 1080000, keterangan: 'Lunas' },
      { nama: 'Abdullah Hakim', kelas: 'SLTA A', sudahDibayar: 840000, keterangan: 'Aktif' },
      { nama: 'Ibrahim Khalil', kelas: 'SLTA A', sudahDibayar: 540000, keterangan: 'Aktif' },
      { nama: 'Zaid Al-Farisi', kelas: 'SLTA B', sudahDibayar: 960000, keterangan: 'Aktif' },
      { nama: 'Yusuf Mansur', kelas: 'SLTA B', sudahDibayar: 1080000, keterangan: 'Lunas' },
      { nama: 'Hamzah Maulana', kelas: 'SLTA C', sudahDibayar: 420000, keterangan: 'Aktif' },
      { nama: 'Salman Al-Farizi', kelas: 'SLTA C', sudahDibayar: 750000, keterangan: 'Aktif' },
      { nama: 'Tariq Ramadhan', kelas: 'SLTA D', sudahDibayar: 630000, keterangan: 'Aktif' },
      { nama: 'Naufal Azhar', kelas: 'SLTA D', sudahDibayar: 1080000, keterangan: 'Lunas' },
      { nama: 'Rasyid Al-Munawwar', kelas: 'TAKHASUS', sudahDibayar: 540000, keterangan: 'Aktif' }
    ].map((s) => ({
      nama: s.nama,
      kelas: s.kelas,
      totalKas: TOTAL_KAS_SANTRI,
      sudahDibayar: s.sudahDibayar,
      tanggungan: Math.max(TOTAL_KAS_SANTRI - s.sudahDibayar, 0),
      keterangan: s.keterangan
    }));

    const pemasukanSeed = [
      { isoDate: '2026-09-10', nominal: 360000, pengirim: 'Bpk. Hendra', keterangan: 'Kas 12 bulan', santri: 'Ahmad Fauzan', hasReceipt: true },
      { isoDate: '2026-09-22', nominal: 300000, pengirim: 'Ibu Rahmawati', keterangan: 'Cicilan kas semester 1', santri: 'Muhammad Rizky', hasReceipt: true },
      { isoDate: '2026-10-08', nominal: 540000, pengirim: 'Bpk. Syarifudin', keterangan: 'Pelunasan tahap 2', santri: 'Umar Syarif', hasReceipt: true },
      { isoDate: '2026-10-19', nominal: 450000, pengirim: 'Ibu Khadijah', keterangan: 'Kas bulanan & tunggakan', santri: 'Abdullah Hakim', hasReceipt: false },
      { isoDate: '2026-11-05', nominal: 600000, pengirim: 'Bpk. Lukman', keterangan: 'Transfer ATM BRI', santri: 'Zaid Al-Farisi', hasReceipt: true },
      { isoDate: '2026-11-18', nominal: 330000, pengirim: 'Ibu Aminah', keterangan: 'Kas 11 bulan', santri: 'Fajar Nugroho', hasReceipt: true },
      { isoDate: '2026-12-03', nominal: 360000, pengirim: 'Bpk. Hendra', keterangan: 'Tambahan kas angkatan', santri: 'Ahmad Fauzan', hasReceipt: true },
      { isoDate: '2026-12-14', nominal: 420000, pengirim: 'Bpk. Ridwan', keterangan: 'Setoran kas akhir tahun', santri: 'Hamzah Maulana', hasReceipt: false }
    ].map((p) => ({
      isoDate: p.isoDate,
      tanggal: formatTanggalDisplay(p.isoDate),
      nominal: p.nominal,
      pengirim: p.pengirim,
      keterangan: p.keterangan,
      santri: p.santri,
      linkBukti: p.hasReceipt ? createDummyReceiptDataUri(p.pengirim, p.santri, p.nominal) : ''
    }));

    const pengeluaranSeed = [
      { isoDate: '2026-09-15', nominal: 275000, keterangan: 'Cetak buku kas & ATK bendahara' },
      { isoDate: '2026-10-12', nominal: 450000, keterangan: 'Konsumsi rapat koordinasi wali santri' },
      { isoDate: '2026-11-10', nominal: 320000, keterangan: 'Perlengkapan kebersihan asrama' },
      { isoDate: '2026-12-01', nominal: 550000, keterangan: 'Pengadaan banner & dokumentasi ujian' },
      { isoDate: '2026-12-12', nominal: 185000, keterangan: 'Fotokopi lembar raport & map' }
    ].map((k) => ({
      isoDate: k.isoDate,
      tanggal: formatTanggalDisplay(k.isoDate),
      nominal: k.nominal,
      keterangan: k.keterangan
    }));

    return {
      santri: santriSeed,
      pemasukan: pemasukanSeed,
      pengeluaran: pengeluaranSeed
    };
  }

  function formatTanggalDisplay(dateStr) {
    if (!dateStr) return '';
    const m = String(dateStr).match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return `${m[3]}/${m[2]}/${m[1]}`;
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return String(dateStr);
    const dd = String(d.getDate()).padStart(2, '0');
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    return `${dd}/${mm}/${d.getFullYear()}`;
  }

  function toIsoDate(dateStr) {
    if (!dateStr) return new Date().toISOString().slice(0, 10);
    const m = String(dateStr).match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (m) return `${m[1]}-${m[2]}-${m[3]}`;
    const d = new Date(dateStr);
    return Number.isNaN(d.getTime()) ? new Date().toISOString().slice(0, 10) : d.toISOString().slice(0, 10);
  }

  function buildRekapBulanan(sudahDibayar) {
    let sisaUang = Number(sudahDibayar) || 0;
    const rekapBulanan = [];
    for (let i = 1; i <= TOTAL_BULAN; i++) {
      const bayarBulanIni = Math.min(sisaUang, TARGET_PER_BULAN);
      const sisaBulanIni = TARGET_PER_BULAN - bayarBulanIni;
      const status = bayarBulanIni === TARGET_PER_BULAN ? 'LUNAS' : (bayarBulanIni > 0 ? 'NYICIL' : 'BELUM BAYAR');
      rekapBulanan.push({
        bulan: `Bulan ${i}`,
        target: TARGET_PER_BULAN,
        dibayar: bayarBulanIni,
        sisa: sisaBulanIni,
        status
      });
      sisaUang -= bayarBulanIni;
    }
    return rekapBulanan;
  }

  let state = createInitialState();

  function getDashboard() {
    let totalTarget = 0;
    let totalTerkumpul = 0;
    let totalTanggungan = 0;
    state.santri.forEach((s) => {
      totalTarget += Number(s.totalKas) || 0;
      totalTerkumpul += Number(s.sudahDibayar) || 0;
      totalTanggungan += Number(s.tanggungan) || 0;
    });

    let totalKeluar = 0;
    const riwayat = state.pengeluaran.map((k) => {
      totalKeluar += Number(k.nominal) || 0;
      return { tanggal: k.tanggal, nominal: Number(k.nominal) || 0, keterangan: k.keterangan };
    });

    return {
      totalTarget,
      totalTerkumpul,
      totalTanggungan,
      totalKeluar,
      saldo: totalTerkumpul - totalKeluar,
      riwayatKeluar: riwayat.slice().reverse()
    };
  }

  function getChartData() {
    const dataMasuk = {};
    const dataKeluar = {};
    const allDates = {};

    const collect = (items, targetMap) => {
      items.forEach((item) => {
        const iso = toIsoDate(item.isoDate);
        const ym = iso.slice(0, 7);
        const [year, month] = ym.split('-');
        const label = `${MONTH_SHORT_ID[Number(month) - 1] || month} ${year}`;
        allDates[ym] = label;
        targetMap[ym] = (targetMap[ym] || 0) + (Number(item.nominal) || 0);
      });
    };

    collect(state.pemasukan, dataMasuk);
    collect(state.pengeluaran, dataKeluar);

    const sortedMonths = Object.keys(allDates).sort();
    return {
      labels: sortedMonths.map((m) => allDates[m]),
      masuk: sortedMonths.map((m) => dataMasuk[m] || 0),
      keluar: sortedMonths.map((m) => dataKeluar[m] || 0)
    };
  }

  function getPemasukanList() {
    return state.pemasukan
      .map((r) => ({
        tanggal: r.tanggal,
        nominal: Number(r.nominal) || 0,
        pengirim: r.pengirim,
        keterangan: r.keterangan,
        santri: r.santri,
        linkBukti: r.linkBukti || ''
      }))
      .reverse();
  }

  function getRekapKelas(kelas) {
    const targetKelas = String(kelas || '').trim();
    return state.santri
      .filter((s) => s.kelas === targetKelas && s.tanggungan > 0)
      .map((s) => {
        const rekap = buildRekapBulanan(s.sudahDibayar);
        const belum = rekap
          .map((r, idx) => (r.dibayar < TARGET_PER_BULAN ? idx + 1 : null))
          .filter(Boolean);
        let teksBulan = '-';
        if (belum.length === TOTAL_BULAN) teksBulan = 'Bulan 1 s/d 36';
        else if (belum.length > 0) teksBulan = 'Bulan ' + belum.join(', ');
        return {
          nama: s.nama,
          belumLunas: teksBulan,
          totalTagihan: s.tanggungan
        };
      });
  }

  function searchSantri(nama, kelas) {
    const key = String(nama || '').trim().toLowerCase();
    const filterKelas = String(kelas || '').trim();
    if (!key) return [];

    return state.santri
      .filter((s) => (!filterKelas || s.kelas === filterKelas) && s.nama.toLowerCase().includes(key))
      .map((s) => ({
        nama: s.nama,
        kelas: s.kelas,
        totalKas: s.totalKas,
        sudahDibayar: s.sudahDibayar,
        tanggungan: s.tanggungan,
        keterangan: s.keterangan,
        rekapBulanan: buildRekapBulanan(s.sudahDibayar)
      }));
  }

  function getSantriList() {
    return state.santri.map((s) => ({
      nama: s.nama,
      kelas: s.kelas,
      totalKas: s.totalKas,
      sudahDibayar: s.sudahDibayar,
      tanggungan: s.tanggungan
    }));
  }

  function addPemasukan(payload) {
    const nominal = Number(payload && payload.nominal) || 0;
    const isoDate = toIsoDate(payload && payload.tanggal);
    const santriNama = (payload && payload.santriNama) || '';
    const santriKelas = (payload && payload.santriKelas) || '';
    const pengirim = (payload && payload.pengirim) || '';
    const keterangan = (payload && payload.keterangan) || '';
    const linkBukti = payload && payload.fileName
      ? createDummyReceiptDataUri(pengirim, santriNama, nominal)
      : '';

    state.pemasukan.push({
      isoDate,
      tanggal: formatTanggalDisplay(isoDate),
      nominal,
      pengirim,
      keterangan,
      santri: santriNama,
      linkBukti
    });

    const target = santriNama.trim().toLowerCase();
    const santri = state.santri.find(
      (s) => s.nama.toLowerCase() === target && (!santriKelas || s.kelas === santriKelas)
    );
    if (santri) {
      santri.sudahDibayar += nominal;
      santri.tanggungan = Math.max(santri.totalKas - santri.sudahDibayar, 0);
      if (santri.tanggungan === 0) santri.keterangan = 'Lunas';
    }

    return { success: true, linkBukti };
  }

  function addPengeluaran(payload) {
    const nominal = Number(payload && payload.nominal) || 0;
    const isoDate = toIsoDate(payload && payload.tanggal);
    const keterangan = (payload && payload.keterangan) || '';

    state.pengeluaran.push({
      isoDate,
      tanggal: formatTanggalDisplay(isoDate),
      nominal,
      keterangan
    });

    return { success: true };
  }

  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  global.__MOCK_API__ = {
    isMock: true,
    adminPasswordHint: MOCK_ADMIN_PASSWORD,
    reset() {
      state = createInitialState();
      return true;
    },
    getStateSnapshot() {
      return JSON.parse(JSON.stringify(state));
    },
    async fetch(action, params = {}) {
      await delay(80);
      switch (action) {
        case 'getDashboard':
          return getDashboard();
        case 'getChartData':
          return getChartData();
        case 'getPemasukanList':
          return getPemasukanList();
        case 'getRekapKelas':
          return getRekapKelas(params.kelas);
        case 'searchSantri':
          return searchSantri(params.nama, params.kelas);
        case 'getSantriList':
          return getSantriList();
        case 'loginAdmin':
          return { success: String(params.password || '') === MOCK_ADMIN_PASSWORD };
        default:
          throw new Error(`Unknown mock GET action: ${action}`);
      }
    },
    async post(action, payload = {}) {
      await delay(80);
      switch (action) {
        case 'loginAdmin':
          return { success: String(payload.password || '') === MOCK_ADMIN_PASSWORD };
        case 'addPemasukan':
          return addPemasukan(payload);
        case 'addPengeluaran':
          return addPengeluaran(payload);
        default:
          return { success: false, error: `Unknown mock POST action: ${action}` };
      }
    }
  };
})(window);
