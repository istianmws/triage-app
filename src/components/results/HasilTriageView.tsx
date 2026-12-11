import React, { useState, useEffect } from 'react';
import type { TriageRecord } from '../../lib/types';
import { getTriageById, getTriageRecords } from '../../lib/triage-storage';
import { TRIAGE_METADATA } from '../../lib/triage-algorithm';
import { HasilBadge } from '../HasilBadge';
import { PrintView } from '../PrintView';
import {
  Printer,
  Download,
  ArrowLeft,
  Hospital,
  User,
  HeartPulse,
  Plus,
  Copy,
  FileCheck,
} from 'lucide-react';

interface HasilTriageViewProps {
  recordId?: string;
}

export const HasilTriageView: React.FC<HasilTriageViewProps> = ({ recordId }) => {
  const [record, setRecord] = useState<TriageRecord | null>(() => {
    if (typeof window !== 'undefined') {
      const searchId = new URLSearchParams(window.location.search).get('id');
      if (searchId) {
        const r = getTriageById(searchId);
        if (r) return r;
      }
    }
    if (recordId && recordId !== '[id]' && recordId !== 'hasil') {
      return getTriageById(recordId);
    }
    const all = getTriageRecords();
    return all.length > 0 ? all[0] : null;
  });
  const [showPrintMode, setShowPrintMode] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let id = recordId;
    if (typeof window !== 'undefined') {
      const searchId = new URLSearchParams(window.location.search).get('id');
      if (searchId) id = searchId;

      if (!id || id === '[id]' || id === 'hasil') {
        const parts = window.location.pathname.split('/');
        const lastPart = parts[parts.length - 1];
        if (lastPart && lastPart !== 'hasil') id = lastPart;
      }

      const params = new URLSearchParams(window.location.search);
      if (params.get('print') === 'true' || window.location.hash === '#print') {
        setShowPrintMode(true);
      }
    }

    if (id && id !== '[id]' && id !== 'hasil') {
      const rec = getTriageById(id);
      if (rec) {
        setRecord(rec);
        return;
      }
    }

    const all = getTriageRecords();
    if (all.length > 0) {
      setRecord(all[0]);
    }
  }, [recordId]);

  if (!record) {
    return (
      <div className="w-full max-w-3xl mx-auto p-12 bg-white rounded-3xl border border-slate-200 text-center space-y-4">
        <HeartPulse className="w-12 h-12 text-slate-400 mx-auto animate-pulse" />
        <h2 className="text-xl font-bold text-slate-800">Memuat Hasil Triage...</h2>
        <p className="text-xs text-slate-500">Mencari data rekam triage prehospital.</p>
        <a
          href="/triage/input"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-white bg-red-600 hover:bg-red-700 text-sm"
        >
          <Plus className="w-4 h-4" /> Input Triage Baru
        </a>
      </div>
    );
  }

  const meta = TRIAGE_METADATA[record.hasilKategori] || TRIAGE_METADATA.hijau;
  const formattedWaktu = new Date(record.waktuKejadian).toLocaleString('id-ID', {
    dateStyle: 'full',
    timeStyle: 'short',
  });

  const handleCopySummary = () => {
    const text = `[HASIL TC-START]\nNo: ${record.noKasus}\nKorban: ${record.namaPasien}\nLokasi: ${record.lokasiKejadian} (Jumlah Korban: ${record.jumlahKorban ?? 1})\nBahasa: ${record.bahasa} | Jenis Kelamin: ${record.jenisKelamin}\nKategori: ${meta.label} (Prioritas ${record.hasilPrioritas})\nSkor Nyeri (FPS): ${record.skorNyeri !== undefined ? record.skorNyeri + '/10' : '-'}\nRujukan: ${record.tujuanRujukan}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-6 pb-16">
      {/* Top Action Bar */}
      <div className="no-print flex flex-wrap items-center justify-between gap-3 bg-white/90 backdrop-blur-md p-4 rounded-3xl border border-slate-200/80 shadow-sm">
        <div className="flex items-center gap-2">
          <a
            href="/data-pasien"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition"
          >
            <ArrowLeft className="w-4 h-4" /> Riwayat Pasien
          </a>
          <span className="text-xs text-slate-400 font-mono hidden sm:inline">{record.noKasus}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleCopySummary}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition"
            title="Salin Ringkasan Pesan Cepat"
          >
            {copied ? <FileCheck className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Tersalin!' : 'Salin Rekap'}
          </button>
          <button
            type="button"
            onClick={() => setShowPrintMode(!showPrintMode)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold transition cursor-pointer ${
              showPrintMode
                ? 'text-slate-900 bg-slate-200 hover:bg-slate-300'
                : 'text-slate-700 bg-slate-100 hover:bg-slate-200'
            }`}
            title="Lihat format dokumen cetak resmi A4"
          >
            <Printer className="w-4 h-4 text-slate-700" />
            {showPrintMode ? 'Tampilan Web' : 'Pratinjau Cetak'}
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-white bg-slate-900 hover:bg-slate-800 transition cursor-pointer shadow-sm"
            title="Cetak atau Simpan PDF Lembar Triage Resmi"
          >
            <Download className="w-4 h-4" /> Cetak PDF (A4)
          </button>
          <a
            href="/triage/input"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold text-white bg-red-600 hover:bg-red-700 shadow-md shadow-red-600/20 transition"
          >
            <Plus className="w-4 h-4" /> Korban Baru
          </a>
        </div>
      </div>

      {/* Normal Web View */}
      {!showPrintMode ? (
        <div className="no-print space-y-6">
          <HasilBadge
            kategori={record.hasilKategori}
            prioritas={record.hasilPrioritas}
            size="hero"
            showDescription={true}
          />

          {/* Tindak Lanjut Penanganan */}
          <div className="p-5 bg-white rounded-3xl border border-slate-200/90 shadow-sm flex items-start gap-4">
            <div className="p-3 bg-red-50 text-red-600 rounded-2xl flex-shrink-0">
              <Hospital className="w-6 h-6" />
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-black uppercase tracking-wider text-red-600">Tindak Lanjut Penanganan</span>
                <span className="text-xs text-slate-400">&bull; Rujukan: <strong>{record.tujuanRujukan}</strong></span>
              </div>
              <p className="text-sm sm:text-base font-bold text-slate-900 leading-snug">
                {meta.rekomendasiTindakan}
              </p>
              <p className="text-xs text-slate-500">
                Alasan Keputusan: {record.alasanKategori || meta.kriteriaKunci}
              </p>
            </div>
          </div>

          {/* Main Details Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Left Column: Asesmen Awal EMS */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <User className="w-4 h-4 text-red-600" /> Asesmen Awal EMS (Transcultural)
                </h3>
                <span className="font-mono text-xs font-black text-slate-500 bg-slate-100 px-2 py-0.5 rounded">
                  {record.noKasus}
                </span>
              </div>

              <table className="w-full text-xs sm:text-sm">
                <tbody>
                  <tr className="border-b border-slate-100">
                    <td className="py-2 text-slate-500 font-semibold w-36">Identitas Korban</td>
                    <td className="py-2 font-bold text-slate-900">{record.namaPasien}</td>
                  </tr>
                  <tr className="border-b border-slate-100">
                    <td className="py-2 text-slate-500 font-semibold">Lokasi Kejadian</td>
                    <td className="py-2 text-slate-800">{record.lokasiKejadian}</td>
                  </tr>
                  <tr className="border-b border-slate-100">
                    <td className="py-2 text-slate-500 font-semibold">Jumlah Korban</td>
                    <td className="py-2 font-bold text-slate-900">{record.jumlahKorban ?? 1} orang</td>
                  </tr>
                  <tr className="border-b border-slate-100">
                    <td className="py-2 text-slate-500 font-semibold">Bahasa Digunakan</td>
                    <td className="py-2 capitalize text-slate-800">{record.bahasa}</td>
                  </tr>
                  <tr className="border-b border-slate-100">
                    <td className="py-2 text-slate-500 font-semibold">Jenis Kelamin</td>
                    <td className="py-2 capitalize text-slate-800">{record.jenisKelamin}</td>
                  </tr>
                  <tr className="border-b border-slate-100">
                    <td className="py-2 text-slate-500 font-semibold">Waktu Pencatatan</td>
                    <td className="py-2 text-slate-800">{formattedWaktu}</td>
                  </tr>
                  <tr>
                    <td className="py-2 text-slate-500 font-semibold">Petugas</td>
                    <td className="py-2 font-bold text-slate-900">{record.namaPetugas}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Right Column: Alur Keputusan Algoritme TC-START */}
            <div className="bg-white rounded-3xl border border-slate-200/90 p-6 shadow-sm space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <HeartPulse className="w-4 h-4 text-red-600" /> Alur Keputusan TC-START
                </h3>
              </div>

              <div className="space-y-3 text-xs sm:text-sm">
                {/* 1. Kemampuan Berjalan */}
                <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-black uppercase text-slate-400 block">1. Kemampuan Berjalan</span>
                    <span className="font-bold text-slate-800">Apakah korban dapat berjalan?</span>
                  </div>
                  <span className={`px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap ${record.dapatBerjalan ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'}`}>
                    {record.dapatBerjalan ? 'YA (HIJAU)' : 'TIDAK'}
                  </span>
                </div>

                {/* 2. Respirasi */}
                {!record.dapatBerjalan && (
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-black uppercase text-slate-400 block">2. Penilaian Respirasi</span>
                      <span className="font-bold text-slate-800">
                        {record.bernapas === false
                          ? record.bernapasSetelahAirway
                            ? 'Bernapas setelah head tilt / open airway'
                            : 'Tetap tidak bernapas setelah open airway'
                          : 'Terdapat respirasi (bernapas)'}
                      </span>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap ${
                      record.bernapas === false
                        ? record.bernapasSetelahAirway
                          ? 'bg-red-100 text-red-800'
                          : 'bg-slate-200 text-slate-900'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {record.bernapas === false
                        ? record.bernapasSetelahAirway
                          ? 'MERAH'
                          : 'HITAM'
                        : 'Bernapas'}
                    </span>
                  </div>
                )}

                {/* 3. Frekuensi Respirasi */}
                {!record.dapatBerjalan && record.bernapas !== false && record.respirasiLebih30 !== undefined && (
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-black uppercase text-slate-400 block">3. Frekuensi Respirasi</span>
                      <span className="font-bold text-slate-800">Respirasi &gt; 30 kali/menit?</span>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap ${record.respirasiLebih30 ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'}`}>
                      {record.respirasiLebih30 ? 'YA (MERAH)' : 'TIDAK (≤ 30)'}
                    </span>
                  </div>
                )}

                {/* 4. Perfusi */}
                {!record.dapatBerjalan && record.bernapas !== false && record.respirasiLebih30 === false && record.perfusiTerganggu !== undefined && (
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-black uppercase text-slate-400 block">4. Penilaian Perfusi</span>
                      <span className="font-bold text-slate-800">CRT &gt; 2 detik atau Nadi &lt; 60 / &gt; 100?</span>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap ${record.perfusiTerganggu ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'}`}>
                      {record.perfusiTerganggu ? 'YA (MERAH)' : 'TIDAK (Normal)'}
                    </span>
                  </div>
                )}

                {/* 5. Status Mental */}
                {!record.dapatBerjalan && record.bernapas !== false && record.respirasiLebih30 === false && record.perfusiTerganggu === false && record.tidakMampuIkutiPerintah !== undefined && (
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-black uppercase text-slate-400 block">5. Status Mental</span>
                      <span className="font-bold text-slate-800">Tidak mampu ikuti perintah sederhana?</span>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap ${record.tidakMampuIkutiPerintah ? 'bg-red-100 text-red-800' : 'bg-emerald-100 text-emerald-800'}`}>
                      {record.tidakMampuIkutiPerintah ? 'YA (MERAH)' : 'TIDAK (Mampu)'}
                    </span>
                  </div>
                )}

                {/* 6. Pengukuran Nyeri (Face Pain Scale) */}
                {!record.dapatBerjalan && record.bernapas !== false && record.respirasiLebih30 === false && record.perfusiTerganggu === false && record.tidakMampuIkutiPerintah === false && record.skorNyeri !== undefined && (
                  <div className="p-3 bg-slate-50 rounded-2xl border border-slate-100 flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] font-black uppercase text-slate-400 block">6. Pengukuran Nyeri (Face Pain Scale)</span>
                      <span className="font-bold text-slate-800">Skor Nyeri: {record.skorNyeri} / 10</span>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold whitespace-nowrap ${
                      record.skorNyeri >= 8
                        ? 'bg-red-100 text-red-800'
                        : record.skorNyeri === 0
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-amber-100 text-amber-800'
                    }`}>
                      {record.skorNyeri >= 8 ? 'MERAH (8–10)' : record.skorNyeri === 0 ? 'HIJAU (0)' : 'KUNING (1–7)'}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="no-print space-y-4">
          <PrintView
            record={record}
            onBack={() => setShowPrintMode(false)}
            isPrintMedia={false}
          />
        </div>
      )}

      {/* Print Media Sheet */}
      <div className="hidden print:block w-full">
        <PrintView record={record} isPrintMedia={true} />
      </div>
    </div>
  );
};
