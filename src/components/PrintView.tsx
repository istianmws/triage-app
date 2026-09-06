import React from 'react';
import type { TriageRecord } from '../lib/types';
import { TRIAGE_METADATA } from '../lib/triage-algorithm';
import { Printer, Download, ArrowLeft, HeartPulse, Check, X } from 'lucide-react';

interface PrintViewProps {
  record: TriageRecord;
  onBack?: () => void;
  isPrintMedia?: boolean;
}

export const PrintView: React.FC<PrintViewProps> = ({ record, onBack, isPrintMedia = false }) => {
  const meta = TRIAGE_METADATA[record.hasilKategori] || TRIAGE_METADATA.hijau;

  const handlePrint = () => {
    window.print();
  };

  const formattedWaktu = new Date(record.waktuKejadian).toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const nowPrintTime = new Date().toLocaleString('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  // Calculate GCS Total safely
  const gcsTotal =
    record.gcs?.total ??
    ((record.gcs?.e || 0) + (record.gcs?.m || 0) + (record.gcs?.v || 0) || undefined);

  return (
    <div className={`w-full ${isPrintMedia ? '' : 'max-w-4xl mx-auto'}`}>
      {/* Action Bar (Screen Only - Hidden during print) */}
      {!isPrintMedia && (
        <div className="no-print mb-6 p-4 bg-white/95 backdrop-blur-md rounded-2xl border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {onBack ? (
              <button
                type="button"
                onClick={onBack}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" /> Kembali ke Tampilan Web
              </button>
            ) : (
              <a
                href={`/triage/hasil/${record.id}`}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition"
              >
                <ArrowLeft className="w-4 h-4" /> Kembali ke Hasil
              </a>
            )}
            <span className="text-xs text-slate-500 hidden sm:inline">
              Format: <strong className="text-slate-800">A4 Portrait (Standar Medis)</strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
              title="Simpan sebagai PDF melalui dialog cetak browser"
            >
              <Download className="w-4 h-4 text-slate-600" /> Simpan PDF
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-black text-white bg-red-600 hover:bg-red-700 shadow-lg shadow-red-600/25 transition active:scale-95 cursor-pointer"
            >
              <Printer className="w-4 h-4" /> Cetak Lembar Triase (A4)
            </button>
          </div>
        </div>
      )}

      {/* Sheet Container: Designed specifically for standard A4 paper */}
      <div className={`bg-white text-slate-900 mx-auto ${
        isPrintMedia 
          ? 'p-0 border-0 shadow-none' 
          : 'p-6 sm:p-8 rounded-2xl border border-slate-300 shadow-xl'
      }`}>
        {/* ============================================================ */}
        {/* KOP SURAT RESMI LEMBAR TRIASE PREHOSPITAL */}
        {/* ============================================================ */}
        <div className="border-b-2 border-slate-900 pb-3 mb-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src="/mas-gono.jpg"
              alt="Logo Mas Gono"
              className="w-13 h-13 rounded-xl object-cover border-2 border-slate-900 shadow-sm flex-shrink-0"
            />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black uppercase px-1.5 py-0.5 rounded bg-red-600 text-white tracking-widest">
                  DOKUMEN RESMI MEDIS
                </span>
                <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                  PREHOSPITAL DISASTER & EMS
                </span>
              </div>
              <h1 className="text-base sm:text-lg font-black uppercase tracking-tight text-slate-900 leading-snug mt-0.5">
                LEMBAR TRIASE PREHOSPITAL & SERAH TERIMA
              </h1>
              <p className="text-[11px] text-slate-700 font-medium">
                Metode <strong>TC-START</strong> (Triage Cepat & Transcultural Nursing) &bull; Mas Gono (Emergency & Disaster Educator)
              </p>
            </div>
          </div>

          <div className="text-right flex-shrink-0 border border-slate-800 rounded-lg p-2 bg-slate-50 min-w-[130px]">
            <div className="text-[9px] uppercase font-bold text-slate-500 leading-none">NO. REGISTRASI KASUS</div>
            <div className="text-sm font-mono font-black text-slate-900 mt-1 leading-tight tracking-tight">
              {record.noKasus}
            </div>
            <div className="text-[9px] font-mono text-slate-500 mt-0.5">
              {formattedWaktu}
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* PITA STATUS KATEGORI & PRIORITAS TRIASE (HIGH IMPACT COLOR) */}
        {/* ============================================================ */}
        <div
          className="mb-3.5 px-4 py-2.5 rounded-xl text-white flex items-center justify-between border-2 shadow-sm"
          style={{
            backgroundColor: meta.warnaHex,
            borderColor: meta.warnaHex,
          }}
        >
          <div>
            <div className="text-[10px] font-black uppercase tracking-wider opacity-90 leading-none">
              KLASIFIKASI KATEGORI TRIASE LAPANGAN:
            </div>
            <div className="text-xl sm:text-2xl font-black uppercase tracking-tight mt-0.5 leading-none">
              {meta.label}
            </div>
            <div className="text-[10px] font-medium opacity-95 mt-1 leading-tight max-w-xl">
              Tindakan: {meta.rekomendasiTindakan}
            </div>
          </div>

          <div className="text-right pl-3 border-l border-white/30 flex-shrink-0">
            <div className="text-[9px] uppercase tracking-wider font-bold opacity-90 leading-none">PRIORITAS</div>
            <div className="text-2xl sm:text-3xl font-black leading-none mt-0.5">
              P - {record.hasilPrioritas}
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* GRID 2 KOLOM: BAGIAN A & B */}
        {/* ============================================================ */}
        <div className="grid grid-cols-2 gap-3 mb-3">
          {/* Box A: Identitas Pasien & Konteks Lapangan */}
          <div className="border border-slate-300 rounded-xl p-2.5 bg-slate-50/40">
            <div className="flex items-center justify-between border-b border-slate-300 pb-1 mb-1.5">
              <h2 className="text-[11px] font-black uppercase tracking-wider text-slate-800">
                A. IDENTITAS PASIEN & TKP
              </h2>
              <span className="text-[9px] font-bold text-slate-500">Konteks Lapangan</span>
            </div>
            <table className="w-full text-[10.5px] leading-tight">
              <tbody>
                <tr className="border-b border-slate-200">
                  <td className="py-1 font-semibold text-slate-600 w-28">Nama Korban</td>
                  <td className="py-1 font-bold text-slate-900">: {record.namaPasien}</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="py-1 font-semibold text-slate-600">Jenis Kelamin</td>
                  <td className="py-1 capitalize text-slate-800">: {record.jenisKelamin}</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="py-1 font-semibold text-slate-600">Keadaan Khusus</td>
                  <td className="py-1 capitalize text-slate-800">
                    : {record.keadaanKhusus === 'difabel' ? 'Difabel / Khusus' : 'Tidak Ada (Umum)'}
                  </td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="py-1 font-semibold text-slate-600">Bahasa Utama</td>
                  <td className="py-1 capitalize text-slate-800">: {record.bahasa}</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="py-1 font-semibold text-slate-600">Lokasi TKP</td>
                  <td className="py-1 text-slate-800">: {record.lokasiKejadian}</td>
                </tr>
                <tr>
                  <td className="py-1 font-semibold text-slate-600">Petugas Lapangan</td>
                  <td className="py-1 font-bold text-slate-900">: {record.namaPetugas} ({record.waktuKategori.toUpperCase()})</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Box B: Alur Temuan Algoritma TC-START */}
          <div className="border border-slate-300 rounded-xl p-2.5 bg-slate-50/40">
            <div className="flex items-center justify-between border-b border-slate-300 pb-1 mb-1.5">
              <h2 className="text-[11px] font-black uppercase tracking-wider text-slate-800">
                B. PARAMETER ALGORITMA TC-START
              </h2>
              <span className="text-[9px] font-bold text-slate-500">Flowchart Penilaian</span>
            </div>
            <table className="w-full text-[10.5px] leading-tight">
              <tbody>
                <tr className="border-b border-slate-200">
                  <td className="py-1 font-semibold text-slate-600 w-32">1. Mobilisasi</td>
                  <td className="py-1 font-bold">
                    : {record.dapatBerjalan ? (
                      <span className="text-emerald-700">Mampu Berjalan Mandiri (HIJAU)</span>
                    ) : (
                      <span className="text-red-700">TIDAK Mampu Berjalan</span>
                    )}
                  </td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="py-1 font-semibold text-slate-600">2. Airway & Napas</td>
                  <td className="py-1">
                    : {record.bernapas === false ? (
                      record.bernapasSetelahAirway ? (
                        <span className="text-red-700 font-bold">Bernapas stlh Airway (MERAH)</span>
                      ) : (
                        <span className="text-slate-900 font-bold">TIDAK Bernapas / Apnea (HITAM)</span>
                      )
                    ) : (
                      <span>Spontan | RR: <strong>{record.frekuensiPernafasan || '-'}x/m</strong> ({record.rrKategori || '<=30'})</span>
                    )}
                  </td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="py-1 font-semibold text-slate-600">3. Sirkulasi / Nadi</td>
                  <td className="py-1">
                    : Nadi Radial: <strong>{record.nadiRadialTeraba ? 'Teraba' : 'TIDAK Teraba'}</strong> | CRT: <strong>{record.crt || '-'}</strong>
                  </td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="py-1 font-semibold text-slate-600">3A. Derajat Nyeri</td>
                  <td className="py-1">
                    : Skor Terpilih: <strong>{record.skorNyeri !== undefined ? `${record.skorNyeri} / 10` : '-'}</strong>
                  </td>
                </tr>
                <tr>
                  <td className="py-1 font-semibold text-slate-600">4. Kesadaran (AVPU)</td>
                  <td className="py-1">
                    : Skala <strong>{record.statusMentalAvpu || '-'}</strong> (
                    {record.statusMentalAvpu === 'A'
                      ? 'Alert / Sadar Penuh'
                      : record.statusMentalAvpu === 'V'
                      ? 'Verbal / Suara'
                      : record.statusMentalAvpu === 'P'
                      ? 'Pain / Respons Nyeri'
                      : record.statusMentalAvpu === 'U'
                      ? 'Unresponsive / Koma'
                      : '-'}
                    )
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* ============================================================ */}
        {/* GRID 2 KOLOM: BAGIAN C & D */}
        {/* ============================================================ */}
        <div className="grid grid-cols-2 gap-3 mb-3">
          {/* Box C: Dokumentasi Klinis Lanjutan (GCS & Nyeri) */}
          <div className="border border-slate-300 rounded-xl p-2.5 bg-slate-50/40">
            <div className="flex items-center justify-between border-b border-slate-300 pb-1 mb-1.5">
              <h2 className="text-[11px] font-black uppercase tracking-wider text-slate-800">
                C. DOKUMENTASI KLINIS MEDIS
              </h2>
              <span className="text-[9px] font-bold text-slate-500">Skor GCS & Nyeri</span>
            </div>

            <div className="grid grid-cols-2 gap-2 mt-1">
              <div className="p-2 bg-white rounded-lg border border-slate-200">
                <div className="text-[9px] text-slate-500 font-bold uppercase">Glasgow Coma Scale (GCS)</div>
                <div className="text-base font-black text-slate-900 mt-0.5 font-mono">
                  E{record.gcs?.e ?? '-'} M{record.gcs?.m ?? '-'} V{record.gcs?.v ?? '-'}
                </div>
                <div className="text-[10px] text-slate-700 font-semibold mt-0.5">
                  Total: <strong className="text-slate-900">{gcsTotal ?? '-'}</strong> / 15
                </div>
              </div>

              <div className="p-2 bg-white rounded-lg border border-slate-200">
                <div className="text-[9px] text-slate-500 font-bold uppercase">Skala Nyeri (NRS 0–10)</div>
                <div className="text-base font-black text-slate-900 mt-0.5 font-mono">
                  {record.skorNyeri !== undefined ? `${record.skorNyeri} / 10` : '-'}
                </div>
                <div className="text-[10px] text-slate-700 font-semibold mt-0.5">
                  {record.skorNyeri !== undefined
                    ? record.skorNyeri === 0
                      ? 'Bebas Nyeri'
                      : record.skorNyeri <= 3
                      ? 'Nyeri Ringan'
                      : record.skorNyeri <= 6
                      ? 'Nyeri Sedang'
                      : 'Nyeri Berat / Hebat'
                    : 'Tidak Dinilai'}
                </div>
              </div>
            </div>
          </div>

          {/* Box D: Asesmen 4 Pilar Transcultural Nursing */}
          <div className="border border-slate-300 rounded-xl p-2.5 bg-slate-50/40">
            <div className="flex items-center justify-between border-b border-slate-300 pb-1 mb-1.5">
              <h2 className="text-[11px] font-black uppercase tracking-wider text-slate-800">
                D. ASESMEN TRANSCULTURAL NURSING
              </h2>
              <span className="text-[9px] font-bold text-slate-500">4 Pilar Budaya</span>
            </div>

            {record.transcultural ? (
              <div className="space-y-1 text-[10px] text-slate-800 mt-1">
                <div className="flex items-center gap-1.5">
                  <span className={`w-3.5 h-3.5 rounded flex items-center justify-center text-[9px] font-black ${record.transcultural?.bahasaDipahami ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'}`}>
                    {record.transcultural?.bahasaDipahami ? '✓' : '—'}
                  </span>
                  <span>1. Bahasa komunikasi dipahami pasien / keluarga</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={`w-3.5 h-3.5 rounded flex items-center justify-center text-[9px] font-black ${record.transcultural?.genderDiperhatikan ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'}`}>
                    {record.transcultural?.genderDiperhatikan ? '✓' : '—'}
                  </span>
                  <span>2. Sensitivitas gender & privasi korban terlindungi</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={`w-3.5 h-3.5 rounded flex items-center justify-center text-[9px] font-black ${record.transcultural?.nyeriEkspresiDiperhatikan ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'}`}>
                    {record.transcultural?.nyeriEkspresiDiperhatikan ? '✓' : '—'}
                  </span>
                  <span>3. Respons kultural nyeri diterima dengan empati</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className={`w-3.5 h-3.5 rounded flex items-center justify-center text-[9px] font-black ${record.transcultural?.dukunganKeluargaDilibatkan ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-500'}`}>
                    {record.transcultural?.dukunganKeluargaDilibatkan ? '✓' : '—'}
                  </span>
                  <span>4. Dukungan keluarga / pendamping diikutsertakan</span>
                </div>
                {record.transcultural?.catatan && (
                  <div className="mt-1 pt-1 border-t border-slate-200 text-[9.5px] italic text-slate-700 bg-white p-1 rounded border border-slate-200">
                    Catatan: "{record.transcultural.catatan}"
                  </div>
                )}
              </div>
            ) : (
              <div className="text-[10px] text-slate-500 italic py-3 text-center">
                (Asesmen transcultural belum dilengkapi pada dokumen ini)
              </div>
            )}
          </div>
        </div>

        {/* ============================================================ */}
        {/* BAGIAN E: RUJUKAN & REKOMENDASI TINDAKAN LAPANGAN */}
        {/* ============================================================ */}
        <div className="border border-slate-300 rounded-xl p-2.5 bg-slate-50/40 mb-3 text-[10.5px]">
          <div className="flex items-center justify-between border-b border-slate-300 pb-1 mb-1.5">
            <h2 className="text-[11px] font-black uppercase tracking-wider text-slate-800">
              E. DISPOSISI RUJUKAN & REKOMENDASI TINDAKAN
            </h2>
            <span className="text-[9px] font-bold text-slate-500">Instruksi Tim Ambulans</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="font-semibold text-slate-600 uppercase text-[9.5px] block">
                Fasilitas / Rumah Sakit Rujukan Tujuan:
              </span>
              <div className="text-sm font-black text-slate-900 mt-0.5">
                {record.tujuanRujukan || 'RSU Tidar'}
              </div>
              <div className="text-[9.5px] text-slate-500 mt-0.5">
                Kriteria Triase: {record.alasanKategori || meta.kriteriaKunci}
              </div>
            </div>

            <div>
              <span className="font-semibold text-slate-600 uppercase text-[9.5px] block">
                Rekomendasi Penanganan Medis Lanjutan:
              </span>
              <div className="text-[10.5px] font-medium text-slate-900 mt-0.5 leading-snug">
                {meta.rekomendasiTindakan}
              </div>
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* BAGIAN F: BERITA ACARA SERAH TERIMA MEDIS (TANDA TANGAN RESMI) */}
        {/* ============================================================ */}
        <div className="border border-slate-400 rounded-xl p-3 bg-white mb-2 avoid-break">
          <div className="text-center font-black uppercase text-[10.5px] text-slate-800 border-b border-slate-300 pb-1 mb-2 tracking-wider">
            BERITA ACARA SERAH TERIMA MEDIS PASIEN TRIASE PREHOSPITAL
          </div>

          <div className="grid grid-cols-2 gap-8 text-[10px]">
            {/* Kolom Pihak 1: Petugas Lapangan Triase */}
            <div className="text-center">
              <p className="font-bold text-slate-700 uppercase tracking-wide">
                1. PETUGAS LAPANGAN / PENGIRIM
              </p>
              <p className="text-slate-500 text-[9px]">Unit Reaksi Cepat / Ambulans Prehospital</p>
              <div className="h-14 flex items-end justify-center">
                <p className="font-black text-slate-900 underline text-[11px]">{record.namaPetugas}</p>
              </div>
              <p className="text-slate-400 text-[8.5px] mt-0.5">Tanda Tangan & Nama Terang</p>
              <p className="text-slate-600 text-[9px] mt-1 font-mono">Waktu Serah: _____ : _____ WIB</p>
            </div>

            {/* Kolom Pihak 2: Dokter / Perawat Triase RS Penerima */}
            <div className="text-center">
              <p className="font-bold text-slate-700 uppercase tracking-wide">
                2. DOKTER / PERAWAT TRIASE RS PENERIMA
              </p>
              <p className="text-slate-500 text-[9px]">Instalasi Gawat Darurat ({record.tujuanRujukan})</p>
              <div className="h-14 flex items-end justify-center">
                <p className="font-black text-slate-900 text-[11px]">( ............................................................ )</p>
              </div>
              <p className="text-slate-400 text-[8.5px] mt-0.5">Tanda Tangan & Nama Terang (IGD)</p>
              <p className="text-slate-600 text-[9px] mt-1 font-mono">Waktu Terima: _____ : _____ WIB</p>
            </div>
          </div>
        </div>

        {/* ============================================================ */}
        {/* LEGAL FOOTER & TIMESTAMP */}
        {/* ============================================================ */}
        <div className="pt-2 border-t border-slate-300 flex items-center justify-between text-[8.5px] text-slate-500">
          <div>
            Dokumen sah rekam medis prehospital TC-START Mas Gono (Emergency & Disaster Educator).
          </div>
          <div className="font-mono">
            Waktu Cetak: {nowPrintTime} WIB &bull; ID: {record.id.slice(0, 8)}
          </div>
        </div>
      </div>
    </div>
  );
};
