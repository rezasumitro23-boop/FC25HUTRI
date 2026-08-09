# LOMBA FC25 — Aplikasi Pendaftaran Tim

Aplikasi pendaftaran resmi Lomba FC25 (Turnamen Antar Unit). Dibangun dengan
**Next.js + TypeScript + Tailwind CSS + Supabase (PostgreSQL)**. Anti pendaftaran
ganda diamankan di **level database** (bukan hanya JavaScript), lengkap dengan
panel admin, export data, dan bukti pendaftaran yang bisa dicetak/PDF.

Prinsip: **1 UNIT = 1 TIM = 2 PESERTA.**

---

## RINGKASAN CEPAT (untuk yang ingin langsung deploy)

1. Buat project gratis di **Supabase** → jalankan `supabase/schema.sql` lalu
   `supabase/seed-units.sql` di SQL Editor.
2. Upload folder ini ke **GitHub**.
3. Import ke **Vercel** → isi 6 Environment Variables (lihat di bawah) → Deploy.
4. Anda dapat **link** seperti `https://nama-anda.vercel.app` untuk dibagikan ke
   peserta lewat WhatsApp. Panel admin ada di `link-anda/admin`.

---

## 1. STRUKTUR APLIKASI

```
fc25-pendaftaran/
├─ supabase/
│  ├─ schema.sql          → tabel, constraint anti-duplikat, fungsi transaksi aman
│  └─ seed-units.sql      → DAFTAR 32 UNIT (edit nama di sini)
├─ src/
│  ├─ config/event.ts     → JUDUL, TANGGAL, LOKASI, kuota (edit di sini)
│  ├─ lib/                → koneksi database, validasi, login admin, tipe data
│  ├─ components/         → papan status, ikon
│  └─ app/
│     ├─ page.tsx         → Halaman utama (hero + status + tombol daftar)
│     ├─ daftar/          → Form pendaftaran (pilih unit, peserta, konfirmasi)
│     ├─ sukses/          → Halaman berhasil + bukti (cetak/PDF)
│     ├─ admin/           → Panel admin (login + dashboard)
│     └─ api/             → Proses di server (daftar, login, hapus, export)
├─ .env.example           → contoh isi Environment Variables
└─ README.md              → panduan ini
```

**Alur peserta:** Beranda → "DAFTAR SEKARANG" → pilih Unit + isi 2 peserta →
konfirmasi → berhasil (dapat nomor `FC25-001`) → cetak bukti.

---

## 2. DATABASE

Dua tabel:

**units** — daftar 32 unit
- `id` (1–32), `unit_name`, `status` (`available` / `registered`)

**registrations** — data pendaftaran
- `id`, `registration_number` (contoh `FC25-001`), `unit_id`,
  `participant_1_name`, `participant_1_phone`,
  `participant_2_name`, `participant_2_phone`, `registered_at`

**Kunci keamanan (poin 8 & 13):**
- `unit_id` diberi constraint **UNIQUE** → satu unit MUSTAHIL muncul dua kali.
- Pendaftaran diproses lewat fungsi `register_team()` yang berjalan dalam satu
  **transaksi** dan mengunci baris unit (`FOR UPDATE`). Jadi jika dua orang
  menekan "Konfirmasi" untuk unit yang sama pada detik yang sama, hanya satu
  yang berhasil; yang lain otomatis ditolak dengan pesan
  *"Unit ini sudah terdaftar…"*. Refresh setelah submit tidak menyebabkan data
  dobel karena constraint dan proses ada di server/database, bukan di browser.
- Nomor `HP` peserta **tidak bisa dibaca publik** (RLS Supabase). Hanya panel
  admin (di server) yang bisa melihat data lengkap.

---

## 3. CARA MEMASUKKAN 32 UNIT

Buka file **`supabase/seed-units.sql`**. Ubah teks di dalam tanda kutip sesuai
daftar Anda. Contoh:

```sql
(1,  'MANAJEMEN'),
(2,  'SUB BIDANG ADM. AKADEMIK'),
...
(32, 'TIM DRIVER')
```

Aturan:
- Jangan mengubah angka `id` (harus 1..32) dan jumlah barisnya.
- Simpan, lalu **copy seluruh isi file** dan jalankan di
  **Supabase → SQL Editor → New query → Run**.
- Aman dijalankan ulang: mengganti nama tidak menghapus data pendaftaran.

> Ingin lebih/kurang dari 32 unit? Tambah/kurangi baris di `seed-units.sql`
> (id berurutan) lalu ubah `totalUnits` di `src/config/event.ts`.

---

## 4. CARA MELIHAT PENDAFTAR

Buka **`https://link-anda.vercel.app/admin`** → login dengan username & password
yang Anda set di Environment Variables. Di dashboard Anda melihat:
- Total Unit, Unit Terdaftar, Unit Tersedia, Total Tim, Total Peserta.
- Tabel semua pendaftar (No, No. Pendaftaran, Unit, Peserta, No HP, Waktu).
- Kotak **pencarian** (cari per unit / nama peserta / no HP / no pendaftaran).
- Tombol **Detail** dan **Hapus** per baris.

Menghapus pendaftaran otomatis mengembalikan unit menjadi **TERSEDIA** lagi.

---

## 5. CARA EXPORT DATA

Di panel admin, klik **"EXPORT CSV / EXCEL"**. File `.csv` akan terunduh dan
bisa langsung dibuka di **Microsoft Excel / Google Sheets** (sudah UTF-8 agar
karakter Indonesia tidak rusak).

---

## 6. CARA MENGGANTI JUDUL, TANGGAL, LOKASI, INFO LOMBA

Buka **`src/config/event.ts`** dan ubah nilainya:

```ts
eventName:     "LOMBA FC25",
eventSubtitle: "TURNAMEN ANTAR UNIT",
occasion:      "Dalam Rangka HUT Kemerdekaan RI",
eventDate:     "17 Agustus 2026",   // ← ganti tanggal
eventLocation: "PIP Makassar",      // ← ganti lokasi
committee:     "Panitia Lomba FC25",
contact:       "0812-xxxx-xxxx",
totalUnits:    32,
```

Setelah diubah, simpan → commit ke GitHub → Vercel akan otomatis deploy ulang
(atau klik "Redeploy" di Vercel).

---

## 7. LANGKAH DEPLOYMENT PALING MUDAH

### A. Siapkan database (Supabase — gratis)
1. Daftar di https://supabase.com → **New project** (catat password database).
2. Buka **SQL Editor → New query** → tempel isi **`supabase/schema.sql`** → **Run**.
3. Buka query baru lagi → tempel isi **`supabase/seed-units.sql`** → **Run**.
4. Buka **Project Settings → API**, catat:
   - `Project URL` → untuk `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → untuk `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → untuk `SUPABASE_SERVICE_ROLE_KEY` (RAHASIA!)
5. (Opsional, agar status realtime): **Database → Replication** → aktifkan
   tabel `units`.

### B. Upload kode ke GitHub
- Buat repository baru, upload seluruh folder ini (tanpa `node_modules`).

### C. Deploy ke Vercel (gratis)
1. Daftar di https://vercel.com → **Add New → Project** → pilih repo GitHub tadi.
2. Bagian **Environment Variables**, isi 6 variabel berikut:

| Nama | Isi |
|------|-----|
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL dari Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | anon public key |
| `SUPABASE_SERVICE_ROLE_KEY` | service_role key (rahasia) |
| `ADMIN_USERNAME` | username admin pilihan Anda |
| `ADMIN_PASSWORD` | password admin yang kuat |
| `ADMIN_SESSION_SECRET` | teks acak panjang (≥32 karakter) |

3. Klik **Deploy**. Selesai — Anda mendapat link publik.

---

## 8. PASTIKAN BISA DARI HP

Seluruh tampilan sudah **responsif** (mobile-first): kartu unit, form, papan
status, dan panel admin menyesuaikan layar HP. Cukup bagikan link Vercel via
WhatsApp; peserta membuka di browser HP tanpa instalasi apa pun.

---

## 9. PENDAFTARAN UNIT YANG SUDAH TERDAFTAR

- Di form, unit yang sudah terdaftar tampil **🔴 SUDAH TERDAFTAR** dan tidak bisa
  dipilih (disabled).
- Meski seseorang memaksa (mis. dua tab / dua HP bersamaan), database menolak
  lewat constraint UNIQUE + transaksi. Pesan yang tampil:
  *"Unit ini sudah terdaftar dan tidak dapat melakukan pendaftaran kembali."*
- Jika seluruh 32 unit terdaftar, tombol daftar dinonaktifkan dan muncul
  **🏆 PENDAFTARAN TELAH DITUTUP**.

---

## 10. LINK / URL HASIL DEPLOYMENT

Link dibuat otomatis oleh Vercel saat deploy (mis.
`https://pendaftaran-fc25.vercel.app`). Karena pembuatan link membutuhkan akun
Vercel & Supabase milik Anda, langkah di bagian 7 di atas menghasilkan link
tersebut dalam beberapa menit. Setelah jadi, itulah link yang Anda bagikan ke
peserta. Panel admin: tambahkan `/admin` di belakang link.

---

## Menjalankan di komputer sendiri (opsional, untuk uji coba)

```bash
npm install
cp .env.example .env.local   # lalu isi nilainya
npm run dev                  # buka http://localhost:3000
```

---

## Keamanan singkat
- Password admin **tidak** ada di kode; diambil dari Environment Variable.
- `service_role` key hanya dipakai di server (tidak pernah dikirim ke browser).
- Anti dobel & anti balapan dijamin database, bukan hanya frontend.
