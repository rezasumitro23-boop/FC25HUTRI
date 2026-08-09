// =====================================================================
//  KONFIGURASI LOMBA — UBAH BAGIAN INI SESUAI KEBUTUHAN ANDA
//  (judul, tanggal, lokasi, dsb). Setelah diubah, deploy ulang.
// =====================================================================

export const eventConfig = {
  // Judul & identitas
  eventName: "LOMBA FC25",
  eventSubtitle: "TURNAMEN ANTAR UNIT",
  tagline: "1 UNIT • 1 TIM • 2 PESERTA",
  occasion: "Dalam Rangka HUT Kemerdekaan RI",

  // Informasi lomba (tampil di halaman utama)
  eventDate: "Agustus 2026",
  eventLocation: "PIP Makassar",
  committee: "Panitia Lomba FC25",
  contact: "0812-xxxx-xxxx", // nomor kontak panitia (opsional)

  // Aturan lomba
  totalUnits: 32, // jumlah Unit (kuota tim)
  playersPerTeam: 2,

  // Format nomor pendaftaran (prefix). Contoh: FC25-001
  // CATATAN: jika mengubah prefix ini, ubah juga di supabase/schema.sql
  // pada fungsi register_team (bagian 'FC25-').
  registrationPrefix: "FC25",
} as const;
