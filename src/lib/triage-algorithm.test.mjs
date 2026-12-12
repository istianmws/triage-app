import test from 'node:test';
import assert from 'node:assert/strict';
import { hitungTriage } from './triage-algorithm.ts';

test('1. Korban dapat berjalan -> HIJAU (Prioritas 3)', () => {
  const res = hitungTriage({
    dapatBerjalan: true,
  });
  assert.equal(res.kategori, 'hijau');
  assert.equal(res.prioritas, 3);
});

test('2. Tidak bernapas & setelah head tilt/open airway tetap tidak bernapas -> HITAM (Prioritas 4)', () => {
  const res = hitungTriage({
    dapatBerjalan: false,
    bernapas: false,
    bernapasSetelahAirway: false,
  });
  assert.equal(res.kategori, 'hitam');
  assert.equal(res.prioritas, 4);
});

test('3. Tidak bernapas & bernapas setelah head tilt/open airway -> MERAH (Prioritas 1)', () => {
  const res = hitungTriage({
    dapatBerjalan: false,
    bernapas: false,
    bernapasSetelahAirway: true,
  });
  assert.equal(res.kategori, 'merah');
  assert.equal(res.prioritas, 1);
});

test('4. Bernapas dengan respirasi > 30 kali/menit -> MERAH (Prioritas 1)', () => {
  const res = hitungTriage({
    dapatBerjalan: false,
    bernapas: true,
    respirasiLebih30: true,
  });
  assert.equal(res.kategori, 'merah');
  assert.equal(res.prioritas, 1);
});

test('5. Perfusi terganggu (CRT > 2 detik atau Nadi < 60 / > 100) -> MERAH (Prioritas 1)', () => {
  const res = hitungTriage({
    dapatBerjalan: false,
    bernapas: true,
    respirasiLebih30: false,
    perfusiTerganggu: true,
  });
  assert.equal(res.kategori, 'merah');
  assert.equal(res.prioritas, 1);
});

test('6. Status mental: tidak mampu mengikuti perintah sederhana -> MERAH (Prioritas 1)', () => {
  const res = hitungTriage({
    dapatBerjalan: false,
    bernapas: true,
    respirasiLebih30: false,
    perfusiTerganggu: false,
    tidakMampuIkutiPerintah: true,
  });
  assert.equal(res.kategori, 'merah');
  assert.equal(res.prioritas, 1);
});

test('7. Face Pain Scale skor 8-10 -> MERAH (Prioritas 1)', () => {
  const res8 = hitungTriage({
    dapatBerjalan: false,
    bernapas: true,
    respirasiLebih30: false,
    perfusiTerganggu: false,
    tidakMampuIkutiPerintah: false,
    skorNyeri: 8,
  });
  assert.equal(res8.kategori, 'merah');
  assert.equal(res8.prioritas, 1);

  const res10 = hitungTriage({
    dapatBerjalan: false,
    bernapas: true,
    respirasiLebih30: false,
    perfusiTerganggu: false,
    tidakMampuIkutiPerintah: false,
    skorNyeri: 10,
  });
  assert.equal(res10.kategori, 'merah');
  assert.equal(res10.prioritas, 1);
});

test('8. Face Pain Scale skor 1-7 -> KUNING (Prioritas 2)', () => {
  const res1 = hitungTriage({
    dapatBerjalan: false,
    bernapas: true,
    respirasiLebih30: false,
    perfusiTerganggu: false,
    tidakMampuIkutiPerintah: false,
    skorNyeri: 1,
  });
  assert.equal(res1.kategori, 'kuning');
  assert.equal(res1.prioritas, 2);

  const res7 = hitungTriage({
    dapatBerjalan: false,
    bernapas: true,
    respirasiLebih30: false,
    perfusiTerganggu: false,
    tidakMampuIkutiPerintah: false,
    skorNyeri: 7,
  });
  assert.equal(res7.kategori, 'kuning');
  assert.equal(res7.prioritas, 2);
});

test('9. Face Pain Scale skor 0 -> HIJAU (Prioritas 3)', () => {
  const res0 = hitungTriage({
    dapatBerjalan: false,
    bernapas: true,
    respirasiLebih30: false,
    perfusiTerganggu: false,
    tidakMampuIkutiPerintah: false,
    skorNyeri: 0,
  });
  assert.equal(res0.kategori, 'hijau');
  assert.equal(res0.prioritas, 3);
});
