export type KategoriTriage = 'merah' | 'kuning' | 'hijau' | 'hitam';
export type PrioritasTriage = 1 | 2 | 3 | 4;

export type BahasaPasien = 'indonesia' | 'jawa' | 'madura' | 'sunda' | 'inggris' | 'lainnya';
export type JenisKelamin = 'laki-laki' | 'perempuan';

export interface TriageAlgorithmInput {
  dapatBerjalan: boolean;
  bernapas?: boolean;
  bernapasSetelahAirway?: boolean;
  respirasiLebih30?: boolean;
  perfusiTerganggu?: boolean; // Perfusi kapiler > 2 detik atau Nadi < 60 / > 100 kali/menit
  tidakMampuIkutiPerintah?: boolean; // Status mental: tidak mampu mengikuti perintah sederhana
  skorNyeri?: number; // Face Pain Scale 0-10 (8-10: Merah, 1-7: Kuning, 0: Hijau)
}

export interface TriageResult {
  kategori: KategoriTriage;
  prioritas: PrioritasTriage;
  label: string;
  penjelasan: string;
  kriteriaKunci: string;
  rekomendasiTindakan: string;
}

export interface TriageRecord {
  id: string;
  noKasus: string; // TCS-YYYYMMDD-XXX

  // Bagian A: Pengaktifan EMS / Asesmen Awal (Transcultural)
  namaPasien: string;
  namaPetugas: string;
  lokasiKejadian: string;
  jumlahKorban: number;
  waktuKejadian: string; // ISO datetime
  bahasa: BahasaPasien;
  jenisKelamin: JenisKelamin;

  // Bagian B: Alur Algoritme TC-START
  dapatBerjalan: boolean;
  bernapas?: boolean;
  bernapasSetelahAirway?: boolean;
  respirasiLebih30?: boolean;
  perfusiTerganggu?: boolean;
  tidakMampuIkutiPerintah?: boolean;
  skorNyeri?: number; // Face Pain Scale 0-10

  // Bagian C: Hasil & Tindak Lanjut
  hasilKategori: KategoriTriage;
  hasilPrioritas: PrioritasTriage;
  alasanKategori?: string;
  tujuanRujukan: string;

  createdAt: string;
  updatedAt?: string;
}

export interface TriageFilterOptions {
  namaPasien?: string;
  dariTanggal?: string;
  sampaiTanggal?: string;
  kategori?: KategoriTriage | 'semua';
}
