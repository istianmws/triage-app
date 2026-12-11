import React from 'react';
import type { TriageRecord } from '../lib/types';
import { TRIAGE_METADATA } from '../lib/triage-algorithm';
import { Printer, Download, ArrowLeft } from 'lucide-react';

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

  return (
    <div className={`w-full ${isPrintMedia ? '' : 'max-w-4xl mx-auto'}`}>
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
              Format: <strong className="text-slate-800">A4 Portrait</strong>
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition cursor-pointer"
            >
              <Download className="w-4 h-4 text-slate-600" /> Simpan PDF
            </button>
            <button
              type="button"
              onClick={handlePrint}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-black text-white bg-red-600 hover:bg-red-700 shadow-lg shadow-red-600/25 transition active:scale-95 cursor-pointer"
            >
              <Printer className="w-4 h-4" /> Cetak Lembar Triage (A4)
            </button>
          </div>
        </div>
      )}

      <div
        className={`bg-white text-slate-900 mx-auto ${
          isPrintMedia ? 'p-0 border-0 shadow-none' : 'p-6 sm:p-8 rounded-2xl border border-slate-300 shadow-xl'
        }`}
      >
        {/* Header */}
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
                  PREHOSPITAL EMS
                </span>
              </div>
              <h1 className="text-base sm:text-lg font-black uppercase tracking-tight text-slate-900 leading-snug mt-0.5">
                LEMBAR TRIAGE TC-START (TRANSCULTURAL START)
              </h1>
              <p className="text-[11px] text-slate-700 font-medium">
                Algoritme Instrumen <strong>TC-START Triage</strong> &bull; Mas Gono Emergency Responder
              </p>
            </div>
          </div>

          <div className="text-right flex-shrink-0 border border-slate-800 rounded-lg p-2 bg-slate-50 min-w-[130px]">
            <div className="text-[9px] uppercase font-bold text-slate-500 leading-none">NO. KASUS</div>
            <div className="text-sm font-mono font-black text-slate-900 mt-1 leading-tight tracking-tight">
              {record.noKasus}
            </div>
            <div className="text-[9px] font-mono text-slate-500 mt-0.5">{formattedWaktu}</div>
          </div>
        </div>

        {/* Category Banner */}
        <div
          className="mb-3.5 px-4 py-2.5 rounded-xl text-white flex items-center justify-between border-2 shadow-sm"
          style={{
            backgroundColor: meta.warnaHex,
            borderColor: meta.warnaHex,
          }}
        >
          <div>
            <div className="text-[10px] font-black uppercase tracking-wider opacity-90 leading-none">
              KATEGORI TRIAGE TC-START:
            </div>
            <div className="text-xl sm:text-2xl font-black uppercase tracking-tight mt-0.5 leading-none">
              {meta.label}
            </div>
            <div className="text-[10px] font-medium opacity-95 mt-1 leading-tight max-w-xl">
              Tindak Lanjut: {meta.rekomendasiTindakan}
            </div>
          </div>

          <div className="text-right pl-3 border-l border-white/30 flex-shrink-0">
            <div className="text-[9px] uppercase tracking-wider font-bold opacity-90 leading-none">PRIORITAS</div>
            <div className="text-2xl sm:text-3xl font-black leading-none mt-0.5">P - {record.hasilPrioritas}</div>
          </div>
        </div>

        {/* Grid A & B */}
        <div className="grid grid-cols-2 gap-3 mb-3">
          {/* Box A: Asesmen Awal */}
          <div className="border border-slate-300 rounded-xl p-2.5 bg-slate-50/40">
            <div className="flex items-center justify-between border-b border-slate-300 pb-1 mb-1.5">
              <h2 className="text-[11px] font-black uppercase tracking-wider text-slate-800">
                A. ASESMEN AWAL EMS (TRANSCULTURAL)
              </h2>
            </div>
            <table className="w-full text-[10.5px] leading-tight">
              <tbody>
                <tr className="border-b border-slate-200">
                  <td className="py-1 font-semibold text-slate-600 w-28">Identitas Korban</td>
                  <td className="py-1 font-bold text-slate-900">: {record.namaPasien}</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="py-1 font-semibold text-slate-600">Lokasi Kejadian</td>
                  <td className="py-1 text-slate-800">: {record.lokasiKejadian}</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="py-1 font-semibold text-slate-600">Jumlah Korban</td>
                  <td className="py-1 font-bold text-slate-900">: {record.jumlahKorban ?? 1} orang</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="py-1 font-semibold text-slate-600">Bahasa Digunakan</td>
                  <td className="py-1 capitalize text-slate-800">: {record.bahasa}</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="py-1 font-semibold text-slate-600">Jenis Kelamin</td>
                  <td className="py-1 capitalize text-slate-800">: {record.jenisKelamin}</td>
                </tr>
                <tr>
                  <td className="py-1 font-semibold text-slate-600">Petugas Lapangan</td>
                  <td className="py-1 font-bold text-slate-900">: {record.namaPetugas}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Box B: Alur Algoritme TC-START */}
          <div className="border border-slate-300 rounded-xl p-2.5 bg-slate-50/40">
            <div className="flex items-center justify-between border-b border-slate-300 pb-1 mb-1.5">
              <h2 className="text-[11px] font-black uppercase tracking-wider text-slate-800">
                B. ALUR ALGORITME TC-START
              </h2>
            </div>
            <table className="w-full text-[10.5px] leading-tight">
              <tbody>
                <tr className="border-b border-slate-200">
                  <td className="py-1 font-semibold text-slate-600 w-36">1. Dapat Berjalan</td>
                  <td className="py-1 font-bold">
                    : {record.dapatBerjalan ? (
                      <span className="text-emerald-700">YA (HIJAU / MINOR)</span>
                    ) : (
                      <span className="text-red-700">TIDAK</span>
                    )}
                  </td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="py-1 font-semibold text-slate-600">2. Respirasi</td>
                  <td className="py-1">
                    : {record.dapatBerjalan ? (
                      '-'
                    ) : record.bernapas === false ? (
                      record.bernapasSetelahAirway ? (
                        <span className="text-red-700 font-bold">Bernapas stlh Open Airway (MERAH)</span>
                      ) : (
                        <span className="text-slate-900 font-bold">Tetap Tidak Bernapas (HITAM)</span>
                      )
                    ) : (
                      'Bernapas'
                    )}
                  </td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="py-1 font-semibold text-slate-600">3. Frekuensi Napas</td>
                  <td className="py-1">
                    : {record.respirasiLebih30 === undefined ? '-' : record.respirasiLebih30 ? '> 30 kali/menit (MERAH)' : '≤ 30 kali/menit'}
                  </td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="py-1 font-semibold text-slate-600">4. Perfusi (CRT/Nadi)</td>
                  <td className="py-1">
                    : {record.perfusiTerganggu === undefined ? '-' : record.perfusiTerganggu ? 'Terganggu (MERAH)' : 'Normal'}
                  </td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="py-1 font-semibold text-slate-600">5. Status Mental</td>
                  <td className="py-1">
                    : {record.tidakMampuIkutiPerintah === undefined
                      ? '-'
                      : record.tidakMampuIkutiPerintah
                        ? 'Tidak Mampu Ikuti Perintah (MERAH)'
                        : 'Mampu Ikuti Perintah'}
                  </td>
                </tr>
                <tr>
                  <td className="py-1 font-semibold text-slate-600">6. Face Pain Scale</td>
                  <td className="py-1 font-bold">
                    : {record.skorNyeri !== undefined ? `${record.skorNyeri} / 10` : '-'}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Box C: Tindak Lanjut & Rujukan */}
        <div className="border border-slate-300 rounded-xl p-2.5 bg-slate-50/40 mb-3 text-[10.5px]">
          <div className="flex items-center justify-between border-b border-slate-300 pb-1 mb-1.5">
            <h2 className="text-[11px] font-black uppercase tracking-wider text-slate-800">
              C. TINDAK LANJUT PENANGANAN & RUJUKAN
            </h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className="font-semibold text-slate-600 uppercase text-[9.5px] block">
                Fasilitas / Rumah Sakit Rujukan:
              </span>
              <div className="text-sm font-black text-slate-900 mt-0.5">{record.tujuanRujukan || 'RSU Tidar'}</div>
              <div className="text-[9.5px] text-slate-500 mt-0.5">
                Alasan: {record.alasanKategori || meta.kriteriaKunci}
              </div>
            </div>

            <div>
              <span className="font-semibold text-slate-600 uppercase text-[9.5px] block">
                Tindak Lanjut Sesuai Kategori:
              </span>
              <div className="text-[10.5px] font-medium text-slate-900 mt-0.5 leading-snug">
                {meta.rekomendasiTindakan}
              </div>
            </div>
          </div>
        </div>

        {/* Serah Terima */}
        <div className="border border-slate-400 rounded-xl p-3 bg-white mb-2 avoid-break">
          <div className="text-center font-black uppercase text-[10.5px] text-slate-800 border-b border-slate-300 pb-1 mb-2 tracking-wider">
            BERITA ACARA SERAH TERIMA MEDIS PREHOSPITAL
          </div>

          <div className="grid grid-cols-2 gap-8 text-[10px]">
            <div className="text-center">
              <p className="font-bold text-slate-700 uppercase tracking-wide">1. PETUGAS LAPANGAN / PENGIRIM</p>
              <div className="h-14 flex items-end justify-center">
                <p className="font-black text-slate-900 underline text-[11px]">{record.namaPetugas}</p>
              </div>
              <p className="text-slate-400 text-[8.5px] mt-0.5">Tanda Tangan & Nama Terang</p>
            </div>

            <div className="text-center">
              <p className="font-bold text-slate-700 uppercase tracking-wide">2. PETUGAS RS PENERIMA ({record.tujuanRujukan})</p>
              <div className="h-14 flex items-end justify-center">
                <p className="font-black text-slate-900 text-[11px]">( ............................................................ )</p>
              </div>
              <p className="text-slate-400 text-[8.5px] mt-0.5">Tanda Tangan & Nama Terang (IGD)</p>
            </div>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-300 flex items-center justify-between text-[8.5px] text-slate-500">
          <div>Dokumen rekam triage prehospital TC-START (Transcultural START).</div>
          <div className="font-mono">
            Waktu Cetak: {nowPrintTime} WIB &bull; ID: {record.id.slice(0, 8)}
          </div>
        </div>
      </div>
    </div>
  );
};
