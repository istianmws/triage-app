import React, { useState, useEffect } from 'react';
import type { TriageRecord, GcsScore, TransculturalAssessment } from '../../lib/types';
import { updateTriageRecord } from '../../lib/triage-storage';
import { HasilBadge } from '../HasilBadge';
import {
  X,
  HeartPulse,
  Globe2,
  Save,
  CheckCircle2,
} from 'lucide-react';

interface LengkapiDataModalProps {
  record: TriageRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (updatedRecord: TriageRecord) => void;
}

export const LengkapiDataModal: React.FC<LengkapiDataModalProps> = ({
  record,
  isOpen,
  onClose,
  onSuccess,
}) => {
  if (!isOpen || !record) return null;

  // Active sub-tab inside modal: 'all' | 'klinis' | 'transcultural'
  const [activeTab, setActiveTab] = useState<'all' | 'klinis' | 'transcultural'>('all');

  // GCS State
  const [gcsE, setGcsE] = useState<number>(record.gcs?.e ?? 4);
  const [gcsM, setGcsM] = useState<number>(record.gcs?.m ?? 6);
  const [gcsV, setGcsV] = useState<number>(record.gcs?.v ?? 5);

  // Pain Score State
  const [skorNyeri, setSkorNyeri] = useState<number>(record.skorNyeri ?? 2);

  // Transcultural Assessment State
  const [bahasaDipahami, setBahasaDipahami] = useState<boolean>(
    record.transcultural?.bahasaDipahami ?? true
  );
  const [genderDiperhatikan, setGenderDiperhatikan] = useState<boolean>(
    record.transcultural?.genderDiperhatikan ?? true
  );
  const [nyeriEkspresiDiperhatikan, setNyeriEkspresiDiperhatikan] = useState<boolean>(
    record.transcultural?.nyeriEkspresiDiperhatikan ?? true
  );
  const [dukunganKeluargaDilibatkan, setDukunganKeluargaDilibatkan] = useState<boolean>(
    record.transcultural?.dukunganKeluargaDilibatkan ?? false
  );
  const [catatanTranscultural, setCatatanTranscultural] = useState<string>(
    record.transcultural?.catatan ?? ''
  );

  const [isSaving, setIsSaving] = useState(false);
  const [showToast, setShowToast] = useState(false);

  // Sync state whenever record prop changes
  useEffect(() => {
    if (record) {
      setGcsE(record.gcs?.e ?? 4);
      setGcsM(record.gcs?.m ?? 6);
      setGcsV(record.gcs?.v ?? 5);
      setSkorNyeri(record.skorNyeri ?? 2);
      setBahasaDipahami(record.transcultural?.bahasaDipahami ?? true);
      setGenderDiperhatikan(record.transcultural?.genderDiperhatikan ?? true);
      setNyeriEkspresiDiperhatikan(record.transcultural?.nyeriEkspresiDiperhatikan ?? true);
      setDukunganKeluargaDilibatkan(record.transcultural?.dukunganKeluargaDilibatkan ?? false);
      setCatatanTranscultural(record.transcultural?.catatan ?? '');
    }
  }, [record]);

  // Close on Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  const gcsTotal = gcsE + gcsM + gcsV;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);

    const updatedGcs: GcsScore = {
      e: gcsE,
      m: gcsM,
      v: gcsV,
      total: gcsTotal,
    };

    const updatedTranscultural: TransculturalAssessment = {
      bahasaDipahami,
      genderDiperhatikan,
      nyeriEkspresiDiperhatikan,
      dukunganKeluargaDilibatkan,
      catatan: catatanTranscultural.trim() || undefined,
    };

    const updatedRecord = updateTriageRecord(record.id, {
      gcs: updatedGcs,
      skorNyeri,
      transcultural: updatedTranscultural,
    });

    setIsSaving(false);
    setShowToast(true);

    if (updatedRecord) {
      setTimeout(() => {
        setShowToast(false);
        onSuccess(updatedRecord);
        onClose();
      }, 500);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 md:p-8 overflow-y-auto bg-slate-950/75 backdrop-blur-md animate-fadeIn">
      <div className="relative w-full max-w-4xl lg:max-w-5xl bg-white rounded-3xl sm:rounded-[2rem] shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[90vh] flex flex-col">
        <form onSubmit={handleSave} className="flex flex-col flex-1 min-h-0 overflow-hidden">
          {/* Modal Header */}
          <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-800 text-white px-6 sm:px-10 py-6 sm:py-7 flex items-start justify-between gap-6 border-b border-slate-700/80 shrink-0">
            <div className="space-y-3 max-w-2xl">
              <div className="flex flex-wrap items-center gap-3">
                <span className="px-3.5 py-1.5 rounded-xl bg-red-500/20 text-red-200 border border-red-400/40 text-xs font-mono font-bold tracking-wider">
                  {record.noKasus}
                </span>
                <HasilBadge kategori={record.hasilKategori} prioritas={record.hasilPrioritas} size="sm" />
              </div>
              <div>
                <h2 className="text-xl sm:text-2xl lg:text-3xl font-black text-white tracking-tight leading-snug">
                  Lengkapi Data Klinis & Transcultural
                </h2>
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs sm:text-sm text-slate-300 mt-2">
                  <span>Pasien: <strong className="text-white font-bold">{record.namaPasien}</strong></span>
                  <span className="text-slate-500">&bull;</span>
                  <span>Rujukan: <span className="text-amber-300 font-semibold">{record.tujuanRujukan}</span></span>
                  <span className="text-slate-500">&bull;</span>
                  <span>Bahasa: <span className="text-slate-200 font-semibold">{record.bahasa?.toUpperCase() || 'INDONESIA'}</span></span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="p-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white transition shrink-0 active:scale-95"
              title="Tutup Modal (Esc)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Tab Selection Filter */}
          <div className="flex items-center gap-3 px-6 sm:px-10 py-4 bg-slate-100/90 border-b border-slate-200/80 text-xs sm:text-sm font-bold overflow-x-auto shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('all')}
              className={`px-4.5 py-2.5 rounded-xl transition-all whitespace-nowrap ${
                activeTab === 'all'
                  ? 'bg-slate-900 text-white shadow-md shadow-slate-900/20'
                  : 'text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
              }`}
            >
              Semua Data Tambahan
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('klinis')}
              className={`px-4.5 py-2.5 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'klinis'
                  ? 'bg-slate-900 text-white shadow-md shadow-slate-900/20'
                  : 'text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
              }`}
            >
              <HeartPulse className="w-4 h-4 text-red-500" /> Data Klinis (GCS & Nyeri)
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('transcultural')}
              className={`px-4.5 py-2.5 rounded-xl transition-all flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'transcultural'
                  ? 'bg-slate-900 text-white shadow-md shadow-slate-900/20'
                  : 'text-slate-600 hover:bg-slate-200/80 hover:text-slate-900'
              }`}
            >
              <Globe2 className="w-4 h-4 text-blue-500" /> Asesmen Transcultural
            </button>
          </div>

          {/* Modal Scrollable Body */}
          <div className="flex-1 overflow-y-auto p-6 sm:p-10 space-y-10">
            {/* ============================================================ */}
            {/* SECTION 1: DATA KLINIS (GCS & SKALA NYERI) */}
            {/* ============================================================ */}
            {(activeTab === 'all' || activeTab === 'klinis') && (
              <div className="space-y-8 bg-slate-50/70 rounded-3xl p-6 sm:p-9 border border-slate-200/90 shadow-sm">
                {/* Section 1 Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 border-b border-slate-200/80 pb-6">
                  <div className="flex items-start sm:items-center gap-4">
                    <div className="p-3.5 rounded-2xl bg-red-100 text-red-600 shadow-sm shrink-0 mt-1 sm:mt-0">
                      <HeartPulse className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-lg sm:text-xl font-black text-slate-900">
                        1. Dokumentasi Klinis (Serah Terima RS)
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-500 mt-1">
                        Parameter Glasgow Coma Scale (E-M-V) & Penilaian Derajat Nyeri Pasien
                      </p>
                    </div>
                  </div>
                  <div className="bg-gradient-to-br from-red-50 to-white px-5 py-3 rounded-2xl border border-red-200 shadow-sm shrink-0 self-start sm:self-auto">
                    <span className="text-[10px] sm:text-xs text-red-600 block uppercase font-bold tracking-wider">Total Skor GCS</span>
                    <div className="flex items-baseline gap-1.5 mt-0.5">
                      <span className="text-2xl sm:text-3xl font-black text-red-600 font-mono leading-none">{gcsTotal}</span>
                      <span className="text-xs sm:text-sm text-slate-400 font-medium">/ 15</span>
                      <span className="ml-2 text-xs font-bold text-slate-600">
                        ({gcsTotal >= 14 ? 'Compos Mentis' : gcsTotal >= 12 ? 'Apatis/Somnolen' : gcsTotal >= 9 ? 'Sopor' : 'Koma'})
                      </span>
                    </div>
                  </div>
                </div>

                {/* GCS Breakdown: E, M, V in Distinct Roomy Cards */}
                <div className="space-y-7">
                  {/* 1. GCS Eye (E) */}
                  <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-sm space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-1 border-b border-slate-100">
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-xl bg-red-100 text-red-700 font-mono font-black text-xs flex items-center justify-center">
                          E
                        </span>
                        <label className="text-sm sm:text-base font-bold text-slate-900">
                          Respon Membuka Mata (Eye Opening)
                        </label>
                      </div>
                      <span className="text-xs font-mono font-bold text-red-700 bg-red-50 px-3 py-1 rounded-xl border border-red-200">
                        Skor E: {gcsE} / 4
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
                      {[
                        { val: 4, label: '4 - Spontan', desc: 'Mata terbuka spontan' },
                        { val: 3, label: '3 - Perintah Suara', desc: 'Buka mata saat dipanggil' },
                        { val: 2, label: '2 - Rangsang Nyeri', desc: 'Buka mata dengan nyeri' },
                        { val: 1, label: '1 - Tidak Ada', desc: 'Tidak membuka mata' },
                      ].map((item) => (
                        <button
                          key={item.val}
                          type="button"
                          onClick={() => setGcsE(item.val)}
                          className={`p-4 rounded-2xl border text-left transition flex flex-col justify-between gap-1.5 ${
                            gcsE === item.val
                              ? 'border-red-600 bg-red-50/90 text-red-900 ring-2 ring-red-400 shadow-md scale-[1.02]'
                              : 'border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-700'
                          }`}
                        >
                          <span className="text-xs sm:text-sm font-bold block">{item.label}</span>
                          <span className="text-[11px] text-slate-500 leading-snug">{item.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 2. GCS Motor (M) */}
                  <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-sm space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-1 border-b border-slate-100">
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-xl bg-red-100 text-red-700 font-mono font-black text-xs flex items-center justify-center">
                          M
                        </span>
                        <label className="text-sm sm:text-base font-bold text-slate-900">
                          Respon Motorik Terbaik (Motor Response)
                        </label>
                      </div>
                      <span className="text-xs font-mono font-bold text-red-700 bg-red-50 px-3 py-1 rounded-xl border border-red-200">
                        Skor M: {gcsM} / 6
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
                      {[
                        { val: 6, label: '6 - Ikuti Perintah', desc: 'Gerakan motorik sesuai perintah' },
                        { val: 5, label: '5 - Melokalisir Nyeri', desc: 'Menepis rangsang nyeri di tubuh' },
                        { val: 4, label: '4 - Menarik (Withdrawal)', desc: 'Menarik ekstremitas menjauhi nyeri' },
                        { val: 3, label: '3 - Fleksi Abnormal', desc: 'Dekortikasi: fleksi kedua siku' },
                        { val: 2, label: '2 - Ekstensi Abnormal', desc: 'Deserebrasi: ekstensi kaku tangan' },
                        { val: 1, label: '1 - Tidak Ada Respons', desc: 'Flaccid, tidak ada pergerakan' },
                      ].map((item) => (
                        <button
                          key={item.val}
                          type="button"
                          onClick={() => setGcsM(item.val)}
                          className={`p-4 rounded-2xl border text-left transition flex flex-col justify-between gap-1.5 ${
                            gcsM === item.val
                              ? 'border-red-600 bg-red-50/90 text-red-900 ring-2 ring-red-400 shadow-md scale-[1.02]'
                              : 'border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-700'
                          }`}
                        >
                          <span className="text-xs sm:text-sm font-bold block">{item.label}</span>
                          <span className="text-[11px] text-slate-500 leading-snug">{item.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 3. GCS Verbal (V) */}
                  <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-sm space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-1 border-b border-slate-100">
                      <div className="flex items-center gap-2.5">
                        <span className="w-7 h-7 rounded-xl bg-red-100 text-red-700 font-mono font-black text-xs flex items-center justify-center">
                          V
                        </span>
                        <label className="text-sm sm:text-base font-bold text-slate-900">
                          Respon Verbal / Bicara (Verbal Response)
                        </label>
                      </div>
                      <span className="text-xs font-mono font-bold text-red-700 bg-red-50 px-3 py-1 rounded-xl border border-red-200">
                        Skor V: {gcsV} / 5
                      </span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
                      {[
                        { val: 5, label: '5 - Orientasi Baik', desc: 'Bicara lancar, orientasi waktu/tempat jelas' },
                        { val: 4, label: '4 - Bingung / Disorientasi', desc: 'Bisa diajak bicara namun bingung' },
                        { val: 3, label: '3 - Kata Tidak Tepat', desc: 'Mengucapkan kata acak/inappropriate' },
                        { val: 2, label: '2 - Mengerang', desc: 'Suara mengerang tanpa kata jelas' },
                        { val: 1, label: '1 - Tidak Ada Respons', desc: 'Tidak mengeluarkan suara sama sekali' },
                      ].map((item) => (
                        <button
                          key={item.val}
                          type="button"
                          onClick={() => setGcsV(item.val)}
                          className={`p-4 rounded-2xl border text-left transition flex flex-col justify-between gap-1.5 ${
                            gcsV === item.val
                              ? 'border-red-600 bg-red-50/90 text-red-900 ring-2 ring-red-400 shadow-md scale-[1.02]'
                              : 'border-slate-200 bg-white hover:bg-slate-50 hover:border-slate-300 text-slate-700'
                          }`}
                        >
                          <span className="text-xs sm:text-sm font-bold block">{item.label}</span>
                          <span className="text-[11px] text-slate-500 leading-snug">{item.desc}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Skala Nyeri (NRS / Wong-Baker) */}
                <div className="pt-8 border-t border-slate-200/80 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <label className="text-sm sm:text-base font-bold text-slate-900 block">
                        Skala Derajat Nyeri Pasien (0 - 10)
                      </label>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Gunakan Wong-Baker Faces / Numeric Rating Scale
                      </p>
                    </div>
                    <span className="text-xs sm:text-sm font-black px-4 py-1.5 bg-red-100 text-red-800 rounded-full font-mono shadow-sm">
                      Skor: {skorNyeri} / 10 ({skorNyeri === 0 ? 'Bebas Nyeri' : skorNyeri <= 3 ? 'Nyeri Ringan' : skorNyeri <= 6 ? 'Nyeri Sedang' : 'Nyeri Berat'})
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 py-2">
                    {[
                      { score: 0, face: '😀', desc: '0 - Bebas Nyeri' },
                      { score: 2, face: '🙂', desc: '2 - Nyeri Ringan' },
                      { score: 4, face: '😐', desc: '4 - Nyeri Sedang' },
                      { score: 6, face: '🙁', desc: '6 - Cukup Berat' },
                      { score: 8, face: '😣', desc: '8 - Nyeri Hebat' },
                      { score: 10, face: '😭', desc: '10 - Tak Tertahankan' },
                    ].map((item) => (
                      <button
                        key={item.score}
                        type="button"
                        onClick={() => setSkorNyeri(item.score)}
                        className={`p-3.5 rounded-2xl border transition flex flex-col items-center gap-1.5 ${
                          Math.abs(skorNyeri - item.score) <= 1
                            ? 'border-red-600 bg-red-50 text-red-900 font-bold scale-105 shadow-md ring-2 ring-red-400'
                            : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-700'
                        }`}
                      >
                        <span className="text-3xl filter drop-shadow-sm">{item.face}</span>
                        <span className="text-xs font-bold leading-tight text-center">{item.desc}</span>
                      </button>
                    ))}
                  </div>

                  <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-2">
                    <div className="flex justify-between text-xs text-slate-500 font-medium">
                      <span>0 (Tidak Sakit)</span>
                      <span>5 (Sedang)</span>
                      <span>10 (Nyeri Paling Parah)</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="10"
                      value={skorNyeri}
                      onChange={(e) => setSkorNyeri(parseInt(e.target.value, 10))}
                      className="w-full h-3 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-red-600"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* ============================================================ */}
            {/* SECTION 2: TRANSCULTURAL NURSING ASSESSMENT */}
            {/* ============================================================ */}
            {(activeTab === 'all' || activeTab === 'transcultural') && (
              <div className="space-y-8 bg-slate-50/70 rounded-3xl p-6 sm:p-9 border border-slate-200/90 shadow-sm">
                <div className="flex items-start sm:items-center gap-4 border-b border-slate-200/80 pb-6">
                  <div className="p-3.5 rounded-2xl bg-blue-100 text-blue-600 shadow-sm shrink-0">
                    <Globe2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg sm:text-xl font-black text-slate-900">
                      2. Pendekatan Transcultural Nursing
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 mt-1">
                      4 Pilar Komunikasi Terapeutik Berbasis Budaya Korban Bencana
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  {/* Pilar 1 */}
                  <label
                    className={`p-5 rounded-2xl border flex items-start gap-4 cursor-pointer transition ${
                      bahasaDipahami ? 'border-emerald-500 bg-emerald-50/80 shadow-sm ring-1 ring-emerald-400' : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={bahasaDipahami}
                      onChange={(e) => setBahasaDipahami(e.target.checked)}
                      className="w-5 h-5 mt-1 rounded text-emerald-600 focus:ring-emerald-500 shrink-0"
                    />
                    <div>
                      <span className="font-bold text-sm sm:text-base text-slate-900 block">
                        1. Bahasa Komunikasi Dipahami Korban
                      </span>
                      <span className="text-xs sm:text-sm text-slate-600 mt-1 block leading-relaxed">
                        Petugas menggunakan bahasa/dialek ({record.bahasa?.toUpperCase() || 'INDONESIA'}) yang dipahami korban & keluarga untuk menenangkan situasi darurat.
                      </span>
                    </div>
                  </label>

                  {/* Pilar 2 */}
                  <label
                    className={`p-5 rounded-2xl border flex items-start gap-4 cursor-pointer transition ${
                      genderDiperhatikan ? 'border-emerald-500 bg-emerald-50/80 shadow-sm ring-1 ring-emerald-400' : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={genderDiperhatikan}
                      onChange={(e) => setGenderDiperhatikan(e.target.checked)}
                      className="w-5 h-5 mt-1 rounded text-emerald-600 focus:ring-emerald-500 shrink-0"
                    />
                    <div>
                      <span className="font-bold text-sm sm:text-base text-slate-900 block">
                        2. Sensitivitas Gender & Menjaga Privasi Korban
                      </span>
                      <span className="text-xs sm:text-sm text-slate-600 mt-1 block leading-relaxed">
                        Menjaga aurat/privasi saat pemeriksaan cedera pakaian, didampingi sesama gender bila memungkinkan.
                      </span>
                    </div>
                  </label>

                  {/* Pilar 3 */}
                  <label
                    className={`p-5 rounded-2xl border flex items-start gap-4 cursor-pointer transition ${
                      nyeriEkspresiDiperhatikan ? 'border-emerald-500 bg-emerald-50/80 shadow-sm ring-1 ring-emerald-400' : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={nyeriEkspresiDiperhatikan}
                      onChange={(e) => setNyeriEkspresiDiperhatikan(e.target.checked)}
                      className="w-5 h-5 mt-1 rounded text-emerald-600 focus:ring-emerald-500 shrink-0"
                    />
                    <div>
                      <span className="font-bold text-sm sm:text-base text-slate-900 block">
                        3. Respons Empatis Terhadap Ekspresi Nyeri Kultural
                      </span>
                      <span className="text-xs sm:text-sm text-slate-600 mt-1 block leading-relaxed">
                        Menghargai cara pasien mengekspresikan nyeri (berdoa, dzikir, atau pasrah) tanpa menghakimi toleransi nyeri korban.
                      </span>
                    </div>
                  </label>

                  {/* Pilar 4 */}
                  <label
                    className={`p-5 rounded-2xl border flex items-start gap-4 cursor-pointer transition ${
                      dukunganKeluargaDilibatkan ? 'border-emerald-500 bg-emerald-50/80 shadow-sm ring-1 ring-emerald-400' : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={dukunganKeluargaDilibatkan}
                      onChange={(e) => setDukunganKeluargaDilibatkan(e.target.checked)}
                      className="w-5 h-5 mt-1 rounded text-emerald-600 focus:ring-emerald-500 shrink-0"
                    />
                    <div>
                      <span className="font-bold text-sm sm:text-base text-slate-900 block">
                        4. Keterlibatan & Dukungan Keluarga / Pendamping
                      </span>
                      <span className="text-xs sm:text-sm text-slate-600 mt-1 block leading-relaxed">
                        Memberikan informasi yang menenangkan kepada keluarga serta mengizinkan pendampingan yang aman di ambulans.
                      </span>
                    </div>
                  </label>

                  {/* Catatan Kultural */}
                  <div className="pt-3 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-2">
                    <label className="block text-xs sm:text-sm font-bold text-slate-800">
                      Catatan Asuhan Kultural Lapangan (Opsional)
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Contoh: Pasien meminta didoakan sebelum dirujuk, keluarga menyusul dengan kendaraan pribadi."
                      value={catatanTranscultural}
                      onChange={(e) => setCatatanTranscultural(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-blue-500 focus:ring-4 focus:ring-blue-100 transition text-xs sm:text-sm font-medium outline-none bg-slate-50/50"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Modal Fixed Footer (Non-overlapping, docked at bottom) */}
          <div className="px-6 sm:px-10 py-4 sm:py-5 bg-slate-50/95 border-t border-slate-200 flex items-center justify-between gap-4 shrink-0 shadow-inner">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-3 rounded-2xl font-bold text-slate-600 hover:text-slate-900 hover:bg-slate-200/70 text-xs sm:text-sm transition active:scale-95"
            >
              Batal
            </button>

            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl font-black text-white bg-red-600 hover:bg-red-700 active:scale-95 shadow-xl shadow-red-600/30 text-xs sm:text-sm transition disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              {isSaving ? 'Menyimpan...' : 'Simpan Data Tambahan'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
