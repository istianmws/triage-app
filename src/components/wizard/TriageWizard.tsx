import React, { useState, useEffect } from 'react';
import type {
  BahasaPasien,
  JenisKelamin,
} from '../../lib/types';
import { hitungTriage } from '../../lib/triage-algorithm';
import {
  saveTriageRecord,
  getSavedOfficerName,
  generateNoKasus,
} from '../../lib/triage-storage';
import { HasilBadge } from '../HasilBadge';
import {
  User,
  MapPin,
  Users,
  ChevronRight,
  ChevronLeft,
  CheckCircle2,
  Hospital,
  AlertCircle,
} from 'lucide-react';
import confetti from 'canvas-confetti';

const FACE_PAIN_SCALE: { score: number; face: string; label: string }[] = [
  { score: 0, face: '😀', label: 'Tidak Nyeri' },
  { score: 1, face: '🙂', label: 'Sangat Ringan' },
  { score: 2, face: '🙂', label: 'Ringan' },
  { score: 3, face: '🙂', label: 'Ringan' },
  { score: 4, face: '😐', label: 'Sedang' },
  { score: 5, face: '😐', label: 'Sedang' },
  { score: 6, face: '🙁', label: 'Cukup Berat' },
  { score: 7, face: '🙁', label: 'Cukup Berat' },
  { score: 8, face: '😣', label: 'Berat' },
  { score: 9, face: '😣', label: 'Sangat Berat' },
  { score: 10, face: '😭', label: 'Tak Tertahankan' },
];

export const TriageWizard: React.FC = () => {
  // Steps: 'asesmen' | 'algoritma' | 'tindak_lanjut'
  const [currentStep, setCurrentStep] = useState<'asesmen' | 'algoritma' | 'tindak_lanjut'>('asesmen');

  // Sub-step inside algoritma:
  // 1: Kemampuan Berjalan
  // 2: Respirasi (+ head tilt / open airway)
  // 3: Frekuensi Respirasi (> 30 kali/menit)
  // 4: Perfusi (CRT > 2 detik / Nadi < 60 atau > 100 kali/menit)
  // 5: Status Mental (Tidak mampu mengikuti perintah sederhana)
  // 6: Pengukuran Nyeri (Face Pain Scale 0-10)
  const [algoSubStep, setAlgoSubStep] = useState<number>(1);

  // Bagian A: Pengaktifan EMS / Asesmen Awal
  const [lokasiKejadian, setLokasiKejadian] = useState('');
  const [jumlahKorban, setJumlahKorban] = useState<number>(1);
  const [bahasa, setBahasa] = useState<BahasaPasien>('indonesia');
  const [jenisKelamin, setJenisKelamin] = useState<JenisKelamin>('laki-laki');
  const [namaPasien, setNamaPasien] = useState('');
  const [namaPetugas, setNamaPetugas] = useState('Mas Gono');
  const [asesmenError, setAsesmenError] = useState('');

  // Bagian B: Alur Algoritme TC-START
  const [dapatBerjalan, setDapatBerjalan] = useState<boolean | null>(null);
  const [bernapas, setBernapas] = useState<boolean | null>(null);
  const [bernapasSetelahAirway, setBernapasSetelahAirway] = useState<boolean | null>(null);
  const [respirasiLebih30, setRespirasiLebih30] = useState<boolean | null>(null);
  const [perfusiTerganggu, setPerfusiTerganggu] = useState<boolean | null>(null);
  const [tidakMampuIkutiPerintah, setTidakMampuIkutiPerintah] = useState<boolean | null>(null);
  const [skorNyeri, setSkorNyeri] = useState<number | null>(null);

  // Bagian C: Tindak Lanjut / Rujukan
  const [tujuanRujukan, setTujuanRujukan] = useState('RSU Tidar');
  const [customRujukan, setCustomRujukan] = useState('');

  useEffect(() => {
    setNamaPetugas(getSavedOfficerName());
  }, []);

  // Live calculation of current triage result
  const calculatedResult = hitungTriage({
    dapatBerjalan: dapatBerjalan ?? false,
    bernapas: bernapas ?? undefined,
    bernapasSetelahAirway: bernapasSetelahAirway ?? undefined,
    respirasiLebih30: respirasiLebih30 ?? undefined,
    perfusiTerganggu: perfusiTerganggu ?? undefined,
    tidakMampuIkutiPerintah: tidakMampuIkutiPerintah ?? undefined,
    skorNyeri: skorNyeri ?? undefined,
  });

  const isAsesmenValid = lokasiKejadian.trim() !== '' && jumlahKorban >= 1;

  const handleNextFromAsesmen = () => {
    if (!isAsesmenValid) {
      setAsesmenError('Mohon lengkapi Lokasi Kejadian dan Jumlah Korban (minimal 1) terlebih dahulu.');
      return;
    }
    setAsesmenError('');
    setCurrentStep('algoritma');
    setAlgoSubStep(1);
  };

  const handleSubmit = (e?: React.FormEvent | React.MouseEvent) => {
    if (e && e.preventDefault) {
      e.preventDefault();
    }

    try {
      const finalRujukan = tujuanRujukan === 'Lainnya' ? customRujukan || 'RS Lainnya' : tujuanRujukan;

      const newRecord = saveTriageRecord({
        namaPasien: namaPasien.trim() || `Korban (${jenisKelamin === 'laki-laki' ? 'L' : 'P'})`,
        namaPetugas: namaPetugas || 'Mas Gono',
        lokasiKejadian: lokasiKejadian.trim() || 'Lokasi Lapangan',
        jumlahKorban: Math.max(1, jumlahKorban || 1),
        waktuKejadian: new Date().toISOString(),
        bahasa,
        jenisKelamin,
        dapatBerjalan: dapatBerjalan ?? false,
        bernapas: bernapas ?? undefined,
        bernapasSetelahAirway: bernapasSetelahAirway ?? undefined,
        respirasiLebih30: respirasiLebih30 ?? undefined,
        perfusiTerganggu: perfusiTerganggu ?? undefined,
        tidakMampuIkutiPerintah: tidakMampuIkutiPerintah ?? undefined,
        skorNyeri: skorNyeri ?? undefined,
        tujuanRujukan: finalRujukan,
      });

      try {
        confetti({
          particleCount: 80,
          spread: 60,
          origin: { y: 0.7 },
        });
      } catch { }

      window.location.href = `/triage/hasil/${newRecord.id}`;
    } catch (err) {
      console.error('Error saving triage record:', err);
      alert('Terjadi kendala saat menyimpan triase: ' + (err as any)?.message);
    }
  };

  const stepsList = [
    { id: 'asesmen', label: '1. Asesmen Awal EMS', shortLabel: '1. Asesmen' },
    { id: 'algoritma', label: '2. Algoritme TC-START', shortLabel: '2. Triage' },
    { id: 'tindak_lanjut', label: '3. Tindak Lanjut', shortLabel: '3. Hasil' },
  ];

  const currentStepIndex = stepsList.findIndex((s) => s.id === currentStep);

  const algoSteps = [
    { id: 1, label: '1. Berjalan' },
    { id: 2, label: '2. Respirasi' },
    { id: 3, label: '3. Frek. Napas' },
    { id: 4, label: '4. Perfusi' },
    { id: 5, label: '5. Status Mental' },
    { id: 6, label: '6. Nyeri (FPS)' },
  ];

  return (
    <div className="w-full max-w-3xl mx-auto pb-10 sm:pb-16">
      {/* Top Header Card */}
      <div className="bg-gradient-to-r from-red-700 via-rose-700 to-red-800 text-white rounded-2xl sm:rounded-3xl p-3 sm:p-5 shadow-lg shadow-red-700/15 mb-3 sm:mb-6 relative overflow-hidden">
        <div className="absolute -right-6 -bottom-6 w-32 h-32 bg-white/10 rounded-full blur-2xl pointer-events-none" />

        <div className="flex items-center justify-between gap-2.5 relative z-10">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <img
              src="/mas-gono.jpg"
              alt="Mas Gono"
              className="w-9 h-9 sm:w-11 sm:h-11 rounded-full border-2 border-amber-300 object-cover shadow-sm flex-shrink-0"
            />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h1 className="text-sm sm:text-xl font-black tracking-tight leading-tight">TC-START</h1>
                <span className="px-1.5 py-0.5 rounded-full bg-white/20 text-amber-200 text-[9px] sm:text-[10px] font-black uppercase tracking-wider">
                  Transcultural START
                </span>
              </div>
              <p className="text-[10px] sm:text-xs text-red-100 font-medium truncate">Siap • Tanggap • Selamat</p>
            </div>
          </div>

          <div className="text-right flex-shrink-0 bg-white/15 backdrop-blur-md px-2 py-1 sm:px-3 sm:py-1.5 rounded-xl border border-white/20">
            <span className="text-[8px] sm:text-[9px] uppercase font-bold text-red-200 block leading-none">No. Kasus</span>
            <span className="font-mono text-[11px] sm:text-xs font-black text-white">{generateNoKasus(0)}</span>
          </div>
        </div>

        {/* Step Progress Bar */}
        <div className="mt-2.5 sm:mt-4 pt-2 sm:pt-3 border-t border-white/20">
          <div className="grid grid-cols-3 gap-1 sm:gap-2 mb-1.5 text-xs font-semibold">
            {stepsList.map((step, idx) => (
              <button
                key={step.id}
                type="button"
                onClick={() => {
                  if (idx <= currentStepIndex || isAsesmenValid) {
                    setCurrentStep(step.id as any);
                  }
                }}
                className={`w-full py-1 sm:py-1.5 px-0.5 sm:px-2 rounded-lg transition text-center truncate ${
                  currentStep === step.id
                    ? 'bg-white text-red-700 font-black shadow-sm'
                    : idx < currentStepIndex
                      ? 'text-white/90 hover:bg-white/10'
                      : 'text-white/40'
                }`}
              >
                <span className="sm:hidden text-[10.5px] font-bold">{step.shortLabel}</span>
                <span className="hidden sm:inline">{step.label}</span>
              </button>
            ))}
          </div>
          <div className="w-full bg-white/20 h-1 sm:h-1.5 rounded-full overflow-hidden">
            <div
              className="bg-white h-full transition-all duration-300 rounded-full shadow-sm"
              style={{ width: `${((currentStepIndex + 1) / stepsList.length) * 100}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Wizard Form Card */}
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-200/80 shadow-md sm:shadow-lg p-3.5 sm:p-8">
        {/* ============================================================ */}
        {/* STEP 1: PENGAKTIFAN EMS / ASESMEN AWAL */}
        {/* ============================================================ */}
        {currentStep === 'asesmen' && (
          <div className="space-y-4 sm:space-y-6 animate-fadeIn">
            <div className="border-b border-slate-100 pb-2.5 sm:pb-4 flex items-center justify-between">
              <div>
                <h2 className="text-base sm:text-xl font-black text-slate-900 flex items-center gap-2">
                  <User className="w-4 h-4 sm:w-5 sm:h-5 text-red-600" /> Pengaktifan EMS / Asesmen Awal
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Identifikasi lokasi kejadian, jumlah korban, bahasa yang digunakan, dan jenis kelamin.
                </p>
              </div>
              <span className="text-[11px] font-bold text-slate-400 sm:hidden">Langkah 1/3</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
              {/* Lokasi Kejadian */}
              <div className="sm:col-span-2">
                <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1">
                  Lokasi Kejadian <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    placeholder="Contoh: Jl. Pemuda No. 12, Magelang"
                    value={lokasiKejadian}
                    onChange={(e) => {
                      setLokasiKejadian(e.target.value);
                      if (asesmenError) setAsesmenError('');
                    }}
                    className="w-full px-3.5 py-2.5 pl-9 sm:px-4 sm:py-3 sm:pl-10 rounded-xl sm:rounded-2xl border border-slate-300 focus:border-red-500 focus:ring-4 focus:ring-red-100 transition text-xs sm:text-sm font-medium outline-none"
                  />
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3 sm:left-3.5 sm:top-3.5" />
                </div>
              </div>

              {/* Jumlah Korban */}
              <div>
                <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1">
                  Jumlah Korban <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min={1}
                    required
                    value={jumlahKorban}
                    onChange={(e) => {
                      const val = parseInt(e.target.value, 10);
                      setJumlahKorban(Number.isNaN(val) ? 1 : Math.max(1, val));
                      if (asesmenError) setAsesmenError('');
                    }}
                    className="w-full px-3.5 py-2.5 pl-9 sm:px-4 sm:py-3 sm:pl-10 rounded-xl sm:rounded-2xl border border-slate-300 focus:border-red-500 focus:ring-4 focus:ring-red-100 transition text-xs sm:text-sm font-bold outline-none"
                  />
                  <Users className="w-4 h-4 text-slate-400 absolute left-3 top-3 sm:left-3.5 sm:top-3.5" />
                </div>
              </div>

              {/* Nama Korban (Opsional untuk pencatatan riwayat) */}
              <div>
                <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1">
                  Identitas / Nama Korban <span className="text-slate-400 font-normal">(Opsional)</span>
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Ny. Siti / Korban #1"
                  value={namaPasien}
                  onChange={(e) => setNamaPasien(e.target.value)}
                  className="w-full px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-xl sm:rounded-2xl border border-slate-300 focus:border-red-500 focus:ring-4 focus:ring-red-100 transition text-xs sm:text-sm font-medium outline-none"
                />
              </div>

              {/* Bahasa yang Digunakan (Transcultural) */}
              <div>
                <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1">
                  Bahasa yang Digunakan <span className="text-red-500">*</span>
                </label>
                <select
                  value={bahasa}
                  onChange={(e) => setBahasa(e.target.value as BahasaPasien)}
                  className="w-full px-3.5 py-2.5 sm:px-4 sm:py-3 rounded-xl sm:rounded-2xl border border-slate-300 focus:border-red-500 focus:ring-4 focus:ring-red-100 transition text-xs sm:text-sm font-medium outline-none bg-white"
                >
                  <option value="indonesia">Bahasa Indonesia</option>
                  <option value="jawa">Bahasa Jawa</option>
                  <option value="madura">Bahasa Madura</option>
                  <option value="sunda">Bahasa Sunda</option>
                  <option value="inggris">Bahasa Inggris / Asing</option>
                  <option value="lainnya">Lainnya</option>
                </select>
              </div>

              {/* Jenis Kelamin (Transcultural) */}
              <div>
                <label className="block text-xs sm:text-sm font-bold text-slate-700 mb-1">
                  Jenis Kelamin <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setJenisKelamin('laki-laki')}
                    className={`py-2.5 px-3 sm:py-3 sm:px-4 rounded-xl sm:rounded-2xl border text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 ${
                      jenisKelamin === 'laki-laki'
                        ? 'border-red-600 bg-red-50 text-red-700 ring-2 ring-red-500'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    Laki-laki
                  </button>
                  <button
                    type="button"
                    onClick={() => setJenisKelamin('perempuan')}
                    className={`py-2.5 px-3 sm:py-3 sm:px-4 rounded-xl sm:rounded-2xl border text-xs sm:text-sm font-bold transition flex items-center justify-center gap-2 ${
                      jenisKelamin === 'perempuan'
                        ? 'border-red-600 bg-red-50 text-red-700 ring-2 ring-red-500'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    Perempuan
                  </button>
                </div>
              </div>
            </div>

            <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900 font-medium">
              <strong>Asesmen Awal Transcultural:</strong> Bahasa yang digunakan dan jenis kelamin merupakan bagian dari asesmen awal transcultural sebelum memulai triage.
            </div>

            {asesmenError && (
              <div className="p-3 sm:p-4 bg-red-50 border border-red-200 rounded-xl sm:rounded-2xl flex items-center gap-2 text-xs sm:text-sm text-red-700 font-bold">
                <AlertCircle className="w-4 h-4 text-red-600 flex-shrink-0" />
                {asesmenError}
              </div>
            )}

            <div className="pt-2 sm:pt-4 border-t border-slate-100 flex justify-end">
              <button
                type="button"
                onClick={handleNextFromAsesmen}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 sm:px-8 sm:py-3.5 rounded-xl sm:rounded-2xl font-black text-white bg-red-600 hover:bg-red-700 active:scale-95 shadow-lg shadow-red-500/25 transition text-sm sm:text-base"
              >
                Mulai Triage (START) <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
          </div>
        )}

        {/* ============================================================ */}
        {/* STEP 2: ALGORITME TC-START */}
        {/* ============================================================ */}
        {currentStep === 'algoritma' && (
          <div className="space-y-6 animate-fadeIn">
            {/* Algorithm Sub-step Tracker */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs font-bold text-slate-500">
              {algoSteps.map((st, idx) => (
                <React.Fragment key={st.id}>
                  <span
                    className={`px-2.5 py-1.5 rounded-xl transition whitespace-nowrap ${
                      algoSubStep === st.id
                        ? 'bg-red-600 text-white shadow-sm'
                        : algoSubStep > st.id
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {st.label}
                  </span>
                  {idx < algoSteps.length - 1 && <span>&rarr;</span>}
                </React.Fragment>
              ))}
            </div>

            {/* SUB-STEP 1: PENILAIAN KEMAMPUAN BERJALAN */}
            {algoSubStep === 1 && (
              <div className="space-y-6">
                <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200">
                  <span className="text-xs uppercase font-black tracking-wider text-emerald-800">
                    LANGKAH 1 — PENILAIAN KEMAMPUAN BERJALAN
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
                    Apakah korban dapat berjalan? (Walking Wounded)
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      setDapatBerjalan(true);
                      setBernapas(null);
                      setBernapasSetelahAirway(null);
                      setRespirasiLebih30(null);
                      setPerfusiTerganggu(null);
                      setTidakMampuIkutiPerintah(null);
                      setSkorNyeri(null);
                    }}
                    className={`p-5 sm:p-6 rounded-2xl sm:rounded-3xl border-2 text-left transition flex items-center justify-between ${
                      dapatBerjalan === true
                        ? 'border-emerald-500 bg-emerald-50 shadow-lg shadow-emerald-500/10 ring-4 ring-emerald-100'
                        : 'border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/50'
                    }`}
                  >
                    <div>
                      <h4 className="text-base sm:text-lg font-black text-slate-900">YA, Dapat Berjalan</h4>
                      <p className="text-xs text-slate-500 mt-0.5">Walking Wounded &rarr; HIJAU (MINOR)</p>
                    </div>
                    <span className="w-8 h-8 rounded-full bg-emerald-500 text-white flex items-center justify-center font-black flex-shrink-0">
                      ✓
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setDapatBerjalan(false);
                      setAlgoSubStep(2);
                    }}
                    className={`p-5 sm:p-6 rounded-2xl sm:rounded-3xl border-2 text-left transition flex items-center justify-between ${
                      dapatBerjalan === false
                        ? 'border-red-500 bg-red-50 shadow-lg shadow-red-500/10 ring-4 ring-red-100'
                        : 'border-slate-200 hover:border-red-300 hover:bg-red-50/50'
                    }`}
                  >
                    <div>
                      <h4 className="text-base sm:text-lg font-black text-slate-900">TIDAK Dapat Berjalan</h4>
                      <p className="text-xs text-slate-500 mt-0.5">Lanjut ke Penilaian Respirasi</p>
                    </div>
                    <span className="w-8 h-8 rounded-full bg-red-500 text-white flex items-center justify-center font-black flex-shrink-0">
                      ✗
                    </span>
                  </button>
                </div>

                {dapatBerjalan === true && (
                  <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-6 h-6 text-emerald-700 flex-shrink-0" />
                      <div className="text-xs sm:text-sm text-emerald-950 font-medium">
                        Kategori: <strong>HIJAU (MINOR)</strong>. Lanjutkan pemantauan dan penanganan sesuai kondisi.
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCurrentStep('tindak_lanjut')}
                      className="px-5 py-2.5 rounded-xl font-black text-white bg-slate-900 hover:bg-slate-800 shadow-md text-xs sm:text-sm whitespace-nowrap"
                    >
                      Lanjut ke Tindak Lanjut &rarr;
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setCurrentStep('asesmen')}
                    className="inline-flex items-center gap-1 text-sm font-bold text-slate-600 hover:text-slate-900"
                  >
                    <ChevronLeft className="w-4 h-4" /> Kembali ke Asesmen Awal
                  </button>
                </div>
              </div>
            )}

            {/* SUB-STEP 2: PENILAIAN RESPIRASI */}
            {algoSubStep === 2 && (
              <div className="space-y-6">
                <div className="p-4 bg-red-50 rounded-2xl border border-red-200">
                  <span className="text-xs uppercase font-black tracking-wider text-red-800">
                    LANGKAH 2 — PENILAIAN RESPIRASI
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
                    Apakah terdapat respirasi?
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      setBernapas(true);
                      setBernapasSetelahAirway(null);
                      setAlgoSubStep(3);
                    }}
                    className={`p-5 rounded-2xl border-2 text-left transition flex items-center justify-between ${
                      bernapas === true
                        ? 'border-emerald-500 bg-emerald-50 ring-4 ring-emerald-100 shadow-sm'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <span className="text-base font-black text-slate-900 block">YA, Bernapas</span>
                      <span className="text-xs text-slate-500">Lanjut ke Frekuensi Respirasi</span>
                    </div>
                    <span className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-black text-xs flex-shrink-0">
                      ✓
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setBernapas(false);
                      setRespirasiLebih30(null);
                      setPerfusiTerganggu(null);
                      setTidakMampuIkutiPerintah(null);
                      setSkorNyeri(null);
                    }}
                    className={`p-5 rounded-2xl border-2 text-left transition flex items-center justify-between ${
                      bernapas === false
                        ? 'border-red-500 bg-red-50 ring-4 ring-red-100 shadow-sm'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <span className="text-base font-black text-slate-900 block">TIDAK Ada Respirasi</span>
                      <span className="text-xs text-slate-500">Lakukan head tilt / open airway</span>
                    </div>
                    <span className="w-7 h-7 rounded-full bg-red-100 text-red-700 flex items-center justify-center font-black text-xs flex-shrink-0">
                      ✗
                    </span>
                  </button>
                </div>

                {bernapas === false && (
                  <div className="p-5 bg-slate-900 text-white rounded-2xl space-y-4">
                    <div>
                      <span className="text-xs uppercase font-bold tracking-wider text-red-400">
                        TINDAKAN: HEAD TILT / OPEN AIRWAY (PEMBUKAAN JALAN NAPAS)
                      </span>
                      <h4 className="text-base font-bold text-white mt-1">
                        Evaluasi kembali setelah pembukaan jalan napas:
                      </h4>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setBernapasSetelahAirway(true)}
                        className={`p-4 rounded-xl border text-left transition ${
                          bernapasSetelahAirway === true
                            ? 'border-red-400 bg-red-600/30 text-white ring-2 ring-red-400'
                            : 'border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        <span className="font-bold text-sm block">Bernapas setelah pembukaan jalan napas</span>
                        <span className="text-xs text-red-300 mt-0.5 block">MERAH (IMMEDIATE)</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setBernapasSetelahAirway(false)}
                        className={`p-4 rounded-xl border text-left transition ${
                          bernapasSetelahAirway === false
                            ? 'border-slate-400 bg-slate-700 text-white ring-2 ring-slate-400'
                            : 'border-slate-700 bg-slate-800 text-slate-300 hover:bg-slate-700'
                        }`}
                      >
                        <span className="font-bold text-sm block">Tetap tidak bernapas</span>
                        <span className="text-xs text-slate-300 mt-0.5 block">HITAM (DECEASED)</span>
                      </button>
                    </div>

                    {bernapasSetelahAirway !== null && (
                      <div className="pt-3 border-t border-slate-800 flex justify-end">
                        <button
                          type="button"
                          onClick={() => setCurrentStep('tindak_lanjut')}
                          className="px-6 py-2.5 rounded-xl font-bold bg-white text-slate-900 hover:bg-slate-100 text-sm"
                        >
                          Lanjut ke Tindak Lanjut &rarr;
                        </button>
                      </div>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setAlgoSubStep(1)}
                    className="inline-flex items-center gap-1 text-sm font-bold text-slate-600 hover:text-slate-900"
                  >
                    <ChevronLeft className="w-4 h-4" /> Kembali ke Langkah 1
                  </button>
                </div>
              </div>
            )}

            {/* SUB-STEP 3: PENILAIAN FREKUENSI RESPIRASI */}
            {algoSubStep === 3 && (
              <div className="space-y-6">
                <div className="p-4 bg-red-50 rounded-2xl border border-red-200">
                  <span className="text-xs uppercase font-black tracking-wider text-red-800">
                    LANGKAH 3 — PENILAIAN FREKUENSI RESPIRASI
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
                    Apakah respirasi &gt; 30 kali/menit?
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      setRespirasiLebih30(true);
                      setPerfusiTerganggu(null);
                      setTidakMampuIkutiPerintah(null);
                      setSkorNyeri(null);
                    }}
                    className={`p-5 sm:p-6 rounded-2xl border-2 text-left transition flex items-center justify-between ${
                      respirasiLebih30 === true
                        ? 'border-red-500 bg-red-50 ring-4 ring-red-100 shadow-sm'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <span className="text-base font-black text-slate-900 block">YA (&gt; 30 kali/menit)</span>
                      <span className="text-xs text-red-700 font-semibold">MERAH (IMMEDIATE)</span>
                    </div>
                    <span className="w-7 h-7 rounded-full bg-red-100 text-red-700 flex items-center justify-center font-black text-xs flex-shrink-0">
                      !
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setRespirasiLebih30(false);
                      setAlgoSubStep(4);
                    }}
                    className={`p-5 sm:p-6 rounded-2xl border-2 text-left transition flex items-center justify-between ${
                      respirasiLebih30 === false
                        ? 'border-emerald-500 bg-emerald-50 ring-4 ring-emerald-100 shadow-sm'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <span className="text-base font-black text-slate-900 block">TIDAK (≤ 30 kali/menit)</span>
                      <span className="text-xs text-slate-500">Lanjut ke Penilaian Perfusi</span>
                    </div>
                    <span className="w-7 h-7 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-black text-xs flex-shrink-0">
                      ✓
                    </span>
                  </button>
                </div>

                {respirasiLebih30 === true && (
                  <div className="p-4 bg-red-50 rounded-2xl border border-red-200 text-xs sm:text-sm text-red-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <span>
                      <strong>Respirasi &gt; 30 kali/menit:</strong> Kategorikan sebagai <strong>MERAH (IMMEDIATE)</strong>.
                    </span>
                    <button
                      type="button"
                      onClick={() => setCurrentStep('tindak_lanjut')}
                      className="px-5 py-2.5 rounded-xl font-bold bg-slate-900 text-white text-xs sm:text-sm whitespace-nowrap hover:bg-slate-800"
                    >
                      Lanjut ke Tindak Lanjut &rarr;
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setAlgoSubStep(2)}
                    className="inline-flex items-center gap-1 text-sm font-bold text-slate-600 hover:text-slate-900"
                  >
                    <ChevronLeft className="w-4 h-4" /> Kembali ke Langkah 2
                  </button>
                </div>
              </div>
            )}

            {/* SUB-STEP 4: PENILAIAN PERFUSI */}
            {algoSubStep === 4 && (
              <div className="space-y-6">
                <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200">
                  <span className="text-xs uppercase font-black tracking-wider text-amber-800">
                    LANGKAH 4 — PENILAIAN PERFUSI
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
                    Apakah terdapat gangguan perfusi?
                  </h3>
                  <ul className="text-xs sm:text-sm text-amber-950 mt-2 space-y-1 list-disc list-inside font-medium">
                    <li>Perfusi kapiler &gt; 2 detik</li>
                    <li>Nadi &lt; 60 atau &gt; 100 kali/menit</li>
                  </ul>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      setPerfusiTerganggu(true);
                      setTidakMampuIkutiPerintah(null);
                      setSkorNyeri(null);
                    }}
                    className={`p-5 sm:p-6 rounded-2xl border-2 text-left transition flex items-center justify-between ${
                      perfusiTerganggu === true
                        ? 'border-red-500 bg-red-50 ring-4 ring-red-100 shadow-sm'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <h4 className="text-base sm:text-lg font-black text-slate-900">YA, Ada Indikator</h4>
                      <p className="text-xs text-red-700 font-semibold mt-0.5">
                        CRT &gt; 2 detik atau Nadi &lt; 60 / &gt; 100 &rarr; MERAH
                      </p>
                    </div>
                    <span className="w-8 h-8 rounded-full bg-red-100 text-red-700 flex items-center justify-center font-black flex-shrink-0">
                      !
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setPerfusiTerganggu(false);
                      setAlgoSubStep(5);
                    }}
                    className={`p-5 sm:p-6 rounded-2xl border-2 text-left transition flex items-center justify-between ${
                      perfusiTerganggu === false
                        ? 'border-emerald-500 bg-emerald-50 ring-4 ring-emerald-100 shadow-sm'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <h4 className="text-base sm:text-lg font-black text-slate-900">TIDAK (Normal)</h4>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Lanjut ke Penilaian Status Mental
                      </p>
                    </div>
                    <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-black flex-shrink-0">
                      ✓
                    </span>
                  </button>
                </div>

                {perfusiTerganggu === true && (
                  <div className="p-4 bg-red-50 rounded-2xl border border-red-200 text-xs sm:text-sm text-red-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <span>
                      <strong>Gangguan Perfusi:</strong> Kategorikan sebagai <strong>MERAH (IMMEDIATE)</strong>.
                    </span>
                    <button
                      type="button"
                      onClick={() => setCurrentStep('tindak_lanjut')}
                      className="px-5 py-2.5 rounded-xl font-bold bg-slate-900 text-white text-xs sm:text-sm whitespace-nowrap hover:bg-slate-800"
                    >
                      Lanjut ke Tindak Lanjut &rarr;
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setAlgoSubStep(3)}
                    className="inline-flex items-center gap-1 text-sm font-bold text-slate-600 hover:text-slate-900"
                  >
                    <ChevronLeft className="w-4 h-4" /> Kembali ke Langkah 3
                  </button>
                </div>
              </div>
            )}

            {/* SUB-STEP 5: PENILAIAN STATUS MENTAL */}
            {algoSubStep === 5 && (
              <div className="space-y-6">
                <div className="p-4 bg-blue-50 rounded-2xl border border-blue-200">
                  <span className="text-xs uppercase font-black tracking-wider text-blue-800">
                    LANGKAH 5 — PENILAIAN STATUS MENTAL
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
                    Apakah korban tidak mampu mengikuti perintah sederhana?
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      setTidakMampuIkutiPerintah(true);
                      setSkorNyeri(null);
                    }}
                    className={`p-5 sm:p-6 rounded-2xl border-2 text-left transition flex items-center justify-between ${
                      tidakMampuIkutiPerintah === true
                        ? 'border-red-500 bg-red-50 ring-4 ring-red-100 shadow-sm'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <h4 className="text-base sm:text-lg font-black text-slate-900">YA, Tidak Mampu</h4>
                      <p className="text-xs text-red-700 font-semibold mt-0.5">MERAH (IMMEDIATE)</p>
                    </div>
                    <span className="w-8 h-8 rounded-full bg-red-100 text-red-700 flex items-center justify-center font-black flex-shrink-0">
                      !
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setTidakMampuIkutiPerintah(false);
                      setAlgoSubStep(6);
                    }}
                    className={`p-5 sm:p-6 rounded-2xl border-2 text-left transition flex items-center justify-between ${
                      tidakMampuIkutiPerintah === false
                        ? 'border-emerald-500 bg-emerald-50 ring-4 ring-emerald-100 shadow-sm'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <h4 className="text-base sm:text-lg font-black text-slate-900">TIDAK (Mampu Ikuti Perintah)</h4>
                      <p className="text-xs text-slate-500 mt-0.5">Lanjut ke Pengukuran Nyeri (Face Pain Scale)</p>
                    </div>
                    <span className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center font-black flex-shrink-0">
                      ✓
                    </span>
                  </button>
                </div>

                {tidakMampuIkutiPerintah === true && (
                  <div className="p-4 bg-red-50 rounded-2xl border border-red-200 text-xs sm:text-sm text-red-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <span>
                      <strong>Tidak Mampu Mengikuti Perintah Sederhana:</strong> Kategorikan sebagai <strong>MERAH (IMMEDIATE)</strong>.
                    </span>
                    <button
                      type="button"
                      onClick={() => setCurrentStep('tindak_lanjut')}
                      className="px-5 py-2.5 rounded-xl font-bold bg-slate-900 text-white text-xs sm:text-sm whitespace-nowrap hover:bg-slate-800"
                    >
                      Lanjut ke Tindak Lanjut &rarr;
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setAlgoSubStep(4)}
                    className="inline-flex items-center gap-1 text-sm font-bold text-slate-600 hover:text-slate-900"
                  >
                    <ChevronLeft className="w-4 h-4" /> Kembali ke Langkah 4
                  </button>
                </div>
              </div>
            )}

            {/* SUB-STEP 6: PENGUKURAN NYERI (FACE PAIN SCALE 0-10) */}
            {algoSubStep === 6 && (
              <div className="space-y-6">
                <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200">
                  <span className="text-xs uppercase font-black tracking-wider text-amber-800">
                    LANGKAH 6 — PENGUKURAN NYERI (FACE PAIN SCALE)
                  </span>
                  <h3 className="text-xl sm:text-2xl font-black text-slate-900 mt-1">
                    Pilih skor nyeri korban (Skala 0–10)
                  </h3>
                  <p className="text-xs sm:text-sm text-amber-900 mt-1">
                    Skor <strong>8–10</strong> = MERAH &bull; Skor <strong>1–7</strong> = KUNING &bull; Skor <strong>0</strong> = HIJAU
                  </p>
                </div>

                {/* Quick Range Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => setSkorNyeri(0)}
                    className={`p-4 rounded-2xl border-2 text-left transition ${
                      skorNyeri === 0
                        ? 'border-emerald-600 bg-emerald-50 ring-4 ring-emerald-100 shadow-md'
                        : 'border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/40'
                    }`}
                  >
                    <div className="text-3xl">😀</div>
                    <h4 className="text-base font-black text-slate-900 mt-2">SKOR 0</h4>
                    <p className="text-xs text-emerald-700 font-bold">HIJAU (MINOR)</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSkorNyeri((prev) => (prev !== null && prev >= 1 && prev <= 7 ? prev : 4))}
                    className={`p-4 rounded-2xl border-2 text-left transition ${
                      skorNyeri !== null && skorNyeri >= 1 && skorNyeri <= 7
                        ? 'border-amber-500 bg-amber-50 ring-4 ring-amber-100 shadow-md'
                        : 'border-slate-200 hover:border-amber-300 hover:bg-amber-50/40'
                    }`}
                  >
                    <div className="flex items-center gap-1 text-3xl">
                      <span>🙂</span>
                      <span>😐</span>
                      <span>🙁</span>
                    </div>
                    <h4 className="text-base font-black text-slate-900 mt-2">SKOR 1 – 7</h4>
                    <p className="text-xs text-amber-700 font-bold">KUNING (DELAYED)</p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSkorNyeri((prev) => (prev !== null && prev >= 8 ? prev : 8))}
                    className={`p-4 rounded-2xl border-2 text-left transition ${
                      skorNyeri !== null && skorNyeri >= 8
                        ? 'border-red-600 bg-red-50 ring-4 ring-red-100 shadow-md'
                        : 'border-slate-200 hover:border-red-300 hover:bg-red-50/40'
                    }`}
                  >
                    <div className="flex items-center gap-1 text-3xl">
                      <span>😣</span>
                      <span>😭</span>
                    </div>
                    <h4 className="text-base font-black text-slate-900 mt-2">SKOR 8 – 10</h4>
                    <p className="text-xs text-red-700 font-bold">MERAH (IMMEDIATE)</p>
                  </button>
                </div>

                {/* Specific 0-10 Face Pain Scale Picker */}
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-700">Pilih Skor Spesifik (Face Pain Scale 0–10):</span>
                    <span className="text-xs font-bold font-mono px-2.5 py-1 rounded-lg bg-white border border-slate-200">
                      Skor: {skorNyeri !== null ? `${skorNyeri} / 10` : 'Belum Dipilih'}
                    </span>
                  </div>
                  <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                    {FACE_PAIN_SCALE.map((item) => (
                      <button
                        key={item.score}
                        type="button"
                        onClick={() => setSkorNyeri(item.score)}
                        className={`p-2 rounded-xl border text-center transition flex flex-col items-center gap-0.5 ${
                          skorNyeri === item.score
                            ? 'bg-slate-900 text-white border-slate-900 shadow-md ring-2 ring-slate-400'
                            : 'bg-white border-slate-200 hover:bg-slate-100 text-slate-800'
                        }`}
                      >
                        <span className="text-xl leading-none">{item.face}</span>
                        <span className="text-xs font-black">{item.score}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {skorNyeri !== null && (
                  <div className="p-4 rounded-2xl bg-slate-100 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="text-xs sm:text-sm text-slate-800">
                      Skor nyeri <strong>{skorNyeri}/10</strong> &rarr; Kategori:{' '}
                      <strong>{calculatedResult.label}</strong>
                    </div>
                    <button
                      type="button"
                      onClick={() => setCurrentStep('tindak_lanjut')}
                      className="px-5 py-2.5 rounded-xl font-bold text-white bg-slate-900 hover:bg-slate-800 text-xs sm:text-sm shadow-md whitespace-nowrap"
                    >
                      Lanjut ke Tindak Lanjut &rarr;
                    </button>
                  </div>
                )}

                <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setAlgoSubStep(5)}
                    className="inline-flex items-center gap-1 text-sm font-bold text-slate-600 hover:text-slate-900"
                  >
                    <ChevronLeft className="w-4 h-4" /> Kembali ke Langkah 5
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ============================================================ */}
        {/* STEP 3: TINDAK LANJUT PENANGANAN & SIMPAN */}
        {/* ============================================================ */}
        {currentStep === 'tindak_lanjut' && (
          <form onSubmit={handleSubmit} className="space-y-6 animate-fadeIn">
            <div className="border-b border-slate-100 pb-4">
              <h2 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                <Hospital className="w-5 h-5 text-red-600" /> Tindak Lanjut Penanganan
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                Konfirmasi hasil kategori TC-START dan tujuan rujukan sebelum menyimpan data.
              </p>
            </div>

            {/* Live Triage Result Preview Banner */}
            <div>
              <label className="block text-xs font-black uppercase text-slate-500 mb-2">
                Hasil Kategori TC-START
              </label>
              <HasilBadge
                kategori={calculatedResult.kategori}
                prioritas={calculatedResult.prioritas}
                size="hero"
                showDescription={true}
              />
            </div>

            {/* Pilihan RS Rujukan */}
            <div className="space-y-3">
              <label className="block text-xs sm:text-sm font-bold text-slate-700">
                Pilih Rumah Sakit / Fasilitas Rujukan
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  'RSU Tidar',
                  'RST Soedjono',
                  'RS Soeroyo',
                  'RSI Kota Magelang',
                  'RS Harapan',
                  'RS Lestari',
                  'Lainnya',
                ].map((rs) => (
                  <button
                    key={rs}
                    type="button"
                    onClick={() => setTujuanRujukan(rs)}
                    className={`py-3 px-4 rounded-xl border text-xs sm:text-sm font-bold transition text-center ${
                      tujuanRujukan === rs
                        ? 'border-red-600 bg-red-50 text-red-800 ring-2 ring-red-400'
                        : 'border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    {rs}
                  </button>
                ))}
              </div>

              {tujuanRujukan === 'Lainnya' && (
                <input
                  type="text"
                  placeholder="Ketikkan nama RS / Puskesmas rujukan lainnya"
                  value={customRujukan}
                  onChange={(e) => setCustomRujukan(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-slate-300 focus:border-red-500 focus:ring-4 focus:ring-red-100 transition text-sm font-medium outline-none"
                />
              )}
            </div>

            {/* Ringkasan Asesmen Awal */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs sm:text-sm space-y-2">
              <div className="font-bold text-slate-800 border-b pb-1 flex items-center justify-between">
                <span>{namaPasien.trim() || `Korban (${jenisKelamin})`}</span>
                <span className="font-mono text-xs text-slate-500">{lokasiKejadian}</span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs text-slate-600">
                <div>
                  Jumlah Korban: <strong className="text-slate-800">{jumlahKorban}</strong>
                </div>
                <div className="capitalize">
                  Bahasa: <strong className="text-slate-800">{bahasa}</strong>
                </div>
                <div className="capitalize">
                  Gender: <strong className="text-slate-800">{jenisKelamin}</strong>
                </div>
                <div>
                  Rujukan: <strong className="text-slate-800">{tujuanRujukan === 'Lainnya' ? (customRujukan || 'RS Lainnya') : tujuanRujukan}</strong>
                </div>
              </div>
            </div>

            {/* Submission Action */}
            <div className="pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <button
                type="button"
                onClick={() => setCurrentStep('algoritma')}
                className="inline-flex items-center gap-1 text-sm font-bold text-slate-600 hover:text-slate-900"
              >
                <ChevronLeft className="w-4 h-4" /> Kembali ke Algoritme
              </button>

              <button
                type="submit"
                onClick={handleSubmit}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-4 rounded-2xl font-black text-white bg-red-600 hover:bg-red-700 active:scale-95 shadow-xl shadow-red-600/30 transition text-base cursor-pointer"
              >
                <CheckCircle2 className="w-5 h-5" /> Simpan & Lihat Hasil Triase
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};
