import type { TriageRecord, TriageFilterOptions } from './types';
import { hitungTriage } from './triage-algorithm';

const STORAGE_KEY = 'tc_start_triage_records_v2';
const OFFICER_KEY = 'tc_start_officer_name';
const UNIT_KEY = 'tc_start_unit_name';

/**
 * Generate No. Kasus with format TCS-YYYYMMDD-XXX
 */
export function generateNoKasus(existingCount = 0): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const index = String(existingCount + 1).padStart(3, '0');
  return `TCS-${year}${month}${day}-${index}`;
}

const INITIAL_SEEDS: TriageRecord[] = [
  {
    id: 'seed-001',
    noKasus: 'TCS-20260820-001',
    namaPasien: 'Ny. Siti Aminah (48 th)',
    namaPetugas: 'Mas Gono - Emergency Responder',
    lokasiKejadian: 'Simpang Tiga Jl. Pemuda, Magelang',
    jumlahKorban: 3,
    waktuKejadian: new Date(Date.now() - 3600000 * 2).toISOString(),
    bahasa: 'jawa',
    jenisKelamin: 'perempuan',
    dapatBerjalan: false,
    bernapas: true,
    respirasiLebih30: true,
    hasilKategori: 'merah',
    hasilPrioritas: 1,
    alasanKategori: 'Frekuensi respirasi > 30 kali/menit.',
    tujuanRujukan: 'RSU Tidar',
    createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
  },
  {
    id: 'seed-002',
    noKasus: 'TCS-20260820-002',
    namaPasien: 'Tn. Joko Prakoso (32 th)',
    namaPetugas: 'Mas Gono - Emergency Responder',
    lokasiKejadian: 'Jl. Ahmad Yani No. 45',
    jumlahKorban: 2,
    waktuKejadian: new Date(Date.now() - 3600000 * 4).toISOString(),
    bahasa: 'indonesia',
    jenisKelamin: 'laki-laki',
    dapatBerjalan: false,
    bernapas: true,
    respirasiLebih30: false,
    perfusiTerganggu: false,
    tidakMampuIkutiPerintah: false,
    skorNyeri: 5,
    hasilKategori: 'kuning',
    hasilPrioritas: 2,
    alasanKategori: 'Respirasi ≤ 30 kali/menit, perfusi normal, mampu mengikuti perintah sederhana, dan skor nyeri Face Pain Scale 5/10 (skor 1–7).',
    tujuanRujukan: 'RST Soedjono',
    createdAt: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
  {
    id: 'seed-003',
    noKasus: 'TCS-20260820-003',
    namaPasien: 'Sdr. Dimas Wahyu (21 th)',
    namaPetugas: 'Tim Mas Gono - Paramedis',
    lokasiKejadian: 'Area Pasar Rejowinangun',
    jumlahKorban: 1,
    waktuKejadian: new Date(Date.now() - 3600000 * 6).toISOString(),
    bahasa: 'indonesia',
    jenisKelamin: 'laki-laki',
    dapatBerjalan: true,
    hasilKategori: 'hijau',
    hasilPrioritas: 3,
    alasanKategori: 'Korban dapat berjalan (walking wounded).',
    tujuanRujukan: 'RS Harapan',
    createdAt: new Date(Date.now() - 3600000 * 6).toISOString(),
  },
];

export function getTriageRecords(filter?: TriageFilterOptions): TriageRecord[] {
  let records: TriageRecord[] = INITIAL_SEEDS;

  if (typeof window !== 'undefined') {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        records = JSON.parse(raw);
      } else {
        records = INITIAL_SEEDS;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_SEEDS));
      }
    } catch (err) {
      console.error('Error reading triage records from localStorage:', err);
      records = INITIAL_SEEDS;
    }
  }

  if (!filter) {
    return [...records].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  return [...records]
    .filter((rec) => {
      if (filter.namaPasien && filter.namaPasien.trim()) {
        const query = filter.namaPasien.toLowerCase().trim();
        const matchName = rec.namaPasien.toLowerCase().includes(query);
        const matchNo = rec.noKasus.toLowerCase().includes(query);
        const matchLoc = rec.lokasiKejadian.toLowerCase().includes(query);
        if (!matchName && !matchNo && !matchLoc) return false;
      }

      if (filter.kategori && filter.kategori !== 'semua') {
        if (rec.hasilKategori !== filter.kategori) return false;
      }

      if (filter.dariTanggal) {
        const recDate = new Date(rec.waktuKejadian).toISOString().split('T')[0];
        if (recDate < filter.dariTanggal) return false;
      }

      if (filter.sampaiTanggal) {
        const recDate = new Date(rec.waktuKejadian).toISOString().split('T')[0];
        if (recDate > filter.sampaiTanggal) return false;
      }

      return true;
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function getTriageById(id: string): TriageRecord | null {
  const records = getTriageRecords();
  return records.find((r) => r.id === id || r.noKasus === id) || null;
}

export function saveTriageRecord(
  recordData: Omit<TriageRecord, 'id' | 'noKasus' | 'hasilKategori' | 'hasilPrioritas' | 'createdAt'> & {
    id?: string;
    noKasus?: string;
  }
): TriageRecord {
  const records = getTriageRecords();

  const result = hitungTriage({
    dapatBerjalan: recordData.dapatBerjalan,
    bernapas: recordData.bernapas,
    bernapasSetelahAirway: recordData.bernapasSetelahAirway,
    respirasiLebih30: recordData.respirasiLebih30,
    perfusiTerganggu: recordData.perfusiTerganggu,
    tidakMampuIkutiPerintah: recordData.tidakMampuIkutiPerintah,
    skorNyeri: recordData.skorNyeri,
  });

  const existingRecord = recordData.id ? records.find((r) => r.id === recordData.id) : undefined;
  const now = new Date().toISOString();
  const recordId = recordData.id || `tcs-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
  const noKasus = recordData.noKasus || (existingRecord ? existingRecord.noKasus : generateNoKasus(records.length));

  const fullRecord: TriageRecord = {
    ...recordData,
    id: recordId,
    noKasus,
    hasilKategori: result.kategori,
    hasilPrioritas: result.prioritas,
    alasanKategori: result.penjelasan,
    createdAt: existingRecord ? existingRecord.createdAt : now,
    updatedAt: existingRecord ? now : undefined,
  };

  if (typeof window !== 'undefined') {
    const updated = [fullRecord, ...records.filter((r) => r.id !== recordId)];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  }

  return fullRecord;
}

export function getSavedOfficerName(): string {
  if (typeof window === 'undefined') return 'Mas Gono';
  return localStorage.getItem(OFFICER_KEY) || 'Mas Gono';
}

export function setSavedOfficerName(name: string): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem(OFFICER_KEY, name);
  }
}

export function getSavedUnitName(): string {
  if (typeof window === 'undefined') return 'Mas Gono Emergency Responder';
  return localStorage.getItem(UNIT_KEY) || 'Mas Gono Emergency Responder';
}

export function setSavedUnitName(unit: string): void {
  if (typeof window !== 'undefined') {
    localStorage.setItem(UNIT_KEY, unit);
  }
}
