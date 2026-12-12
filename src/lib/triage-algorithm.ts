import type { TriageAlgorithmInput, TriageResult, KategoriTriage, PrioritasTriage } from './types';

export const TRIAGE_METADATA: Record<KategoriTriage, {
  label: string;
  prioritas: PrioritasTriage;
  warnaHex: string;
  warnaBg: string;
  warnaBorder: string;
  warnaBadgeText: string;
  kriteriaKunci: string;
  rekomendasiTindakan: string;
}> = {
  merah: {
    label: 'MERAH (IMMEDIATE)',
    prioritas: 1,
    warnaHex: '#DC2626',
    warnaBg: '#FEF2F2',
    warnaBorder: '#FCA5A5',
    warnaBadgeText: 'text-red-700 bg-red-100 border-red-300',
    kriteriaKunci: 'Perlu penanganan segera (Prioritas tertinggi): bernapas setelah pembukaan jalan napas, respirasi > 30 kali/menit, perfusi kapiler > 2 detik atau nadi < 60 / > 100 kali/menit, tidak mampu mengikuti perintah sederhana, atau skor nyeri 8–10.',
    rekomendasiTindakan: 'Prioritaskan penanganan segera dan evakuasi ke fasilitas rujukan (Prioritas 1).',
  },
  kuning: {
    label: 'KUNING (DELAYED)',
    prioritas: 2,
    warnaHex: '#D97706',
    warnaBg: '#FFFBEB',
    warnaBorder: '#FCD34D',
    warnaBadgeText: 'text-amber-700 bg-amber-100 border-amber-300',
    kriteriaKunci: 'Kondisi serius tetapi masih dapat ditunda sementara: tidak dapat berjalan, respirasi ≤ 30 kali/menit, perfusi normal, mampu mengikuti perintah sederhana, dan skor nyeri 1–7.',
    rekomendasiTindakan: 'Penanganan dapat ditunda sementara sesuai kategori (Prioritas 2). Pantau kondisi secara berkala.',
  },
  hijau: {
    label: 'HIJAU (MINOR)',
    prioritas: 3,
    warnaHex: '#059669',
    warnaBg: '#ECFDF5',
    warnaBorder: '#6EE7B7',
    warnaBadgeText: 'text-emerald-700 bg-emerald-100 border-emerald-300',
    kriteriaKunci: 'Cedera relatif ringan: korban dapat berjalan (walking wounded), atau respirasi, perfusi, status mental normal dengan skor nyeri 0.',
    rekomendasiTindakan: 'Lanjutkan pemantauan dan penanganan sesuai kondisi (Prioritas 3).',
  },
  hitam: {
    label: 'HITAM (DECEASED)',
    prioritas: 4,
    warnaHex: '#1E293B',
    warnaBg: '#F1F5F9',
    warnaBorder: '#94A3B8',
    warnaBadgeText: 'text-slate-800 bg-slate-200 border-slate-400',
    kriteriaKunci: 'Tidak bernapas setelah pembukaan jalan napas (head tilt / open airway).',
    rekomendasiTindakan: 'Tandai sebagai kategori hitam sesuai algoritme TC-START (Prioritas 4).',
  },
};

/**
 * Pure function to calculate TC-START Triage outcome based on Algoritme Instrumen TC-START Triage
 */
export function hitungTriage(input: TriageAlgorithmInput): TriageResult {
  // STEP 1 — PENILAIAN KEMAMPUAN BERJALAN (Walking Wounded)
  if (input.dapatBerjalan) {
    return {
      kategori: 'hijau',
      prioritas: 3,
      label: TRIAGE_METADATA.hijau.label,
      penjelasan: 'Korban dapat berjalan (walking wounded).',
      kriteriaKunci: TRIAGE_METADATA.hijau.kriteriaKunci,
      rekomendasiTindakan: TRIAGE_METADATA.hijau.rekomendasiTindakan,
    };
  }

  // STEP 2 — PENILAIAN RESPIRASI
  if (input.bernapas === false) {
    if (input.bernapasSetelahAirway === true) {
      return {
        kategori: 'merah',
        prioritas: 1,
        label: TRIAGE_METADATA.merah.label,
        penjelasan: 'Korban bernapas setelah pembukaan jalan napas (head tilt / open airway).',
        kriteriaKunci: TRIAGE_METADATA.merah.kriteriaKunci,
        rekomendasiTindakan: TRIAGE_METADATA.merah.rekomendasiTindakan,
      };
    }

    return {
      kategori: 'hitam',
      prioritas: 4,
      label: TRIAGE_METADATA.hitam.label,
      penjelasan: 'Korban tetap tidak bernapas setelah pembukaan jalan napas (head tilt / open airway).',
      kriteriaKunci: TRIAGE_METADATA.hitam.kriteriaKunci,
      rekomendasiTindakan: TRIAGE_METADATA.hitam.rekomendasiTindakan,
    };
  }

  // STEP 3 — PENILAIAN FREKUENSI RESPIRASI (> 30 kali/menit)
  if (input.respirasiLebih30 === true) {
    return {
      kategori: 'merah',
      prioritas: 1,
      label: TRIAGE_METADATA.merah.label,
      penjelasan: 'Frekuensi respirasi > 30 kali/menit.',
      kriteriaKunci: TRIAGE_METADATA.merah.kriteriaKunci,
      rekomendasiTindakan: TRIAGE_METADATA.merah.rekomendasiTindakan,
    };
  }

  // STEP 4 — PENILAIAN PERFUSI (Perfusi kapiler > 2 detik atau Nadi < 60 / > 100 kali/menit)
  if (input.perfusiTerganggu === true) {
    return {
      kategori: 'merah',
      prioritas: 1,
      label: TRIAGE_METADATA.merah.label,
      penjelasan: 'Terdapat gangguan perfusi (perfusi kapiler > 2 detik atau nadi < 60 / > 100 kali/menit).',
      kriteriaKunci: TRIAGE_METADATA.merah.kriteriaKunci,
      rekomendasiTindakan: TRIAGE_METADATA.merah.rekomendasiTindakan,
    };
  }

  // STEP 5 — PENILAIAN STATUS MENTAL (Tidak mampu mengikuti perintah sederhana)
  if (input.tidakMampuIkutiPerintah === true) {
    return {
      kategori: 'merah',
      prioritas: 1,
      label: TRIAGE_METADATA.merah.label,
      penjelasan: 'Korban tidak mampu mengikuti perintah sederhana.',
      kriteriaKunci: TRIAGE_METADATA.merah.kriteriaKunci,
      rekomendasiTindakan: TRIAGE_METADATA.merah.rekomendasiTindakan,
    };
  }

  // STEP 6 — PENGUKURAN NYERI (Face Pain Scale 0–10)
  if (input.skorNyeri !== undefined && input.skorNyeri >= 8) {
    return {
      kategori: 'merah',
      prioritas: 1,
      label: TRIAGE_METADATA.merah.label,
      penjelasan: `Pengukuran nyeri Face Pain Scale menunjukkan skor ${input.skorNyeri}/10 (skor 8–10).`,
      kriteriaKunci: TRIAGE_METADATA.merah.kriteriaKunci,
      rekomendasiTindakan: TRIAGE_METADATA.merah.rekomendasiTindakan,
    };
  }

  if (input.skorNyeri === 0) {
    return {
      kategori: 'hijau',
      prioritas: 3,
      label: TRIAGE_METADATA.hijau.label,
      penjelasan: 'Respirasi, perfusi, dan status mental normal dengan skor nyeri Face Pain Scale 0/10.',
      kriteriaKunci: TRIAGE_METADATA.hijau.kriteriaKunci,
      rekomendasiTindakan: TRIAGE_METADATA.hijau.rekomendasiTindakan,
    };
  }

  // Skor nyeri 1–7 -> KUNING (DELAYED)
  return {
    kategori: 'kuning',
    prioritas: 2,
    label: TRIAGE_METADATA.kuning.label,
    penjelasan: `Respirasi ≤ 30 kali/menit, perfusi normal, mampu mengikuti perintah sederhana, dan skor nyeri Face Pain Scale ${input.skorNyeri ?? '1–7'}/10 (skor 1–7).`,
    kriteriaKunci: TRIAGE_METADATA.kuning.kriteriaKunci,
    rekomendasiTindakan: TRIAGE_METADATA.kuning.rekomendasiTindakan,
  };
}
