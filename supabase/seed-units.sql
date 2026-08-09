-- =====================================================================
--  DAFTAR 32 UNIT — EDIT NAMA DI SINI SESUAI DAFTAR SEBENARNYA
--  Jalankan di Supabase SQL Editor setelah schema.sql.
--
--  Cara ganti nama: cukup ubah teks di dalam tanda kutip.
--  JANGAN mengubah angka id (1..32) dan jumlah barisnya.
--  Aman dijalankan ulang: nama akan diperbarui, data pendaftaran TIDAK hilang.
-- =====================================================================

insert into public.units (id, unit_name) values
  (1,  'MANAJEMEN'),
  (2,  'SUB BIDANG ADM. AKADEMIK'),
  (3,  'SUB BIDANG ADM. KETARUNAAN & ALUMNI'),
  (4,  'SUB BIDANG KEUANGAN'),
  (5,  'SUB BIDANG UMUM'),
  (6,  'SPI'),
  (7,  'SPM'),
  (8,  'PRODI NAUTIKA'),
  (9,  'PRODI TEKNIKA'),
  (10, 'PRODI KALK'),
  (11, 'PPPM'),
  (12, 'PMMK'),
  (13, 'UNIT SIMULATOR'),
  (14, 'UNIT LABORATORIUM'),
  (15, 'UNIT BAHASA'),
  (16, 'UNIT KESEHATAN'),
  (17, 'UOS'),
  (18, 'UNIT ASRAMA'),
  (19, 'UNIT PERPUSTAKAAN'),
  (20, 'UNIT PSIKOLOGI'),
  (21, 'IT'),
  (22, 'DIVISI PENGEMBANGAN USAHA'),
  (23, 'LSP-P1 MAKASSAR'),
  (24, 'KELOMPOK DOSEN'),
  (25, 'MANAGER DIKLAT'),
  (26, 'PUKP-07'),
  (27, 'BLUE OCEAN'),
  (28, 'PPK'),
  (29, 'PERMAKANAN'),
  (30, 'TIM SECURITY'),
  (31, 'TIM CLEANING SERVICE'),
  (32, 'TIM DRIVER')
on conflict (id) do update set unit_name = excluded.unit_name;
