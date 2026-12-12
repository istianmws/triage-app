import * as XLSX from 'xlsx';
import type { TriageRecord } from './types';
import { TRIAGE_METADATA } from './triage-algorithm';

/**
 * Export triage records to formatted Excel (.xlsx) workbook
 */
export function exportTriageToExcel(records: TriageRecord[], customFilename?: string): void {
  const rows = records.map((rec, index) => {
    const meta = TRIAGE_METADATA[rec.hasilKategori] || TRIAGE_METADATA.hijau;

    return {
      'No.': index + 1,
      'No. Kasus': rec.noKasus,
      'Identitas / Nama Korban': rec.namaPasien,
      'Lokasi Kejadian': rec.lokasiKejadian,
      'Jumlah Korban': rec.jumlahKorban ?? 1,
      'Bahasa yang Digunakan': rec.bahasa ? rec.bahasa.toUpperCase() : '-',
      'Jenis Kelamin': rec.jenisKelamin ? rec.jenisKelamin.toUpperCase() : '-',
      'Waktu Pencatatan': new Date(rec.waktuKejadian).toLocaleString('id-ID'),
      'Petugas': rec.namaPetugas,

      // Hasil Triage
      'Kategori Triage': meta.label,
      'Prioritas': rec.hasilPrioritas,
      'Tujuan Rujukan': rec.tujuanRujukan,

      // Alur Algoritme TC-START
      '1. Dapat Berjalan?': rec.dapatBerjalan ? 'YA (HIJAU)' : 'TIDAK',
      '2. Respirasi':
        rec.dapatBerjalan
          ? '-'
          : rec.bernapas === false
            ? rec.bernapasSetelahAirway
              ? 'Bernapas setelah Open Airway'
              : 'Tetap Tidak Bernapas'
            : 'Bernapas',
      '3. Respirasi > 30x/menit?':
        rec.respirasiLebih30 === undefined ? '-' : rec.respirasiLebih30 ? 'YA (> 30x/m)' : 'TIDAK (≤ 30x/m)',
      '4. Gangguan Perfusi (CRT > 2d / Nadi < 60 atau > 100)?':
        rec.perfusiTerganggu === undefined ? '-' : rec.perfusiTerganggu ? 'YA' : 'TIDAK',
      '5. Tidak Mampu Ikuti Perintah Sederhana?':
        rec.tidakMampuIkutiPerintah === undefined ? '-' : rec.tidakMampuIkutiPerintah ? 'YA' : 'TIDAK',
      '6. Skor Nyeri (Face Pain Scale 0-10)': rec.skorNyeri !== undefined ? rec.skorNyeri : '-',
      'Keterangan / Alasan': rec.alasanKategori || '-',
    };
  });

  const worksheet = XLSX.utils.json_to_sheet(rows);
  worksheet['!cols'] = [
    { wch: 6 },
    { wch: 18 },
    { wch: 24 },
    { wch: 30 },
    { wch: 14 },
    { wch: 18 },
    { wch: 14 },
    { wch: 22 },
    { wch: 24 },
    { wch: 22 },
    { wch: 10 },
    { wch: 20 },
    { wch: 18 },
    { wch: 26 },
    { wch: 22 },
    { wch: 30 },
    { wch: 28 },
    { wch: 22 },
    { wch: 40 },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Rekam Triage TC-START');

  const now = new Date();
  const dateStr = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const filename = customFilename || `TC-START-Data-Pasien-${dateStr}.xlsx`;

  XLSX.writeFile(workbook, filename);
}
