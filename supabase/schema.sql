-- =====================================================================
--  LOMBA FC25 — SKEMA DATABASE (Supabase / PostgreSQL)
--  Jalankan SELURUH isi file ini di: Supabase Dashboard > SQL Editor > New query
--  Aman dijalankan berulang (idempotent).
-- =====================================================================

-- ---------- TABEL UNITS ----------
create table if not exists public.units (
  id         integer primary key,
  unit_name  text not null,
  status     text not null default 'available'
             check (status in ('available', 'registered'))
);

-- ---------- SEQUENCE NOMOR PENDAFTARAN ----------
create sequence if not exists public.fc25_reg_seq start 1;

-- ---------- TABEL REGISTRATIONS ----------
create table if not exists public.registrations (
  id                   bigint generated always as identity primary key,
  registration_number  text not null unique,
  -- KUNCI ANTI-DUPLIKAT: satu unit hanya bisa muncul SATU KALI.
  unit_id              integer not null unique references public.units(id),
  participant_1_name   text not null,
  participant_1_phone  text not null,
  participant_2_name   text not null,
  participant_2_phone  text not null,
  registered_at        timestamptz not null default now()
);

create index if not exists idx_registrations_unit on public.registrations(unit_id);

-- ---------- FUNGSI PENDAFTARAN (TRANSAKSI AMAN) ----------
-- Fungsi ini berjalan atomik. Ia mengunci baris unit (FOR UPDATE) agar
-- dua orang yang mendaftar Unit sama secara bersamaan tidak bisa dobel.
-- security definer => dapat menulis meski RLS aktif untuk publik.
create or replace function public.register_team(
  p_unit_id  integer,
  p_p1_name  text,
  p_p1_phone text,
  p_p2_name  text,
  p_p2_phone text
) returns public.registrations
language plpgsql
security definer
set search_path = public
as $$
declare
  v_unit   public.units;
  v_reg    public.registrations;
  v_number text;
begin
  -- Validasi dasar di sisi server (tidak mengandalkan frontend saja)
  if length(trim(coalesce(p_p1_name, ''))) < 3
     or length(trim(coalesce(p_p2_name, ''))) < 3 then
    raise exception 'INVALID_NAME';
  end if;

  if p_p1_phone !~ '^(0|62)[0-9]{8,13}$'
     or p_p2_phone !~ '^(0|62)[0-9]{8,13}$' then
    raise exception 'INVALID_PHONE';
  end if;

  -- Kunci baris unit agar pendaftaran serentak diproses berurutan
  select * into v_unit from public.units where id = p_unit_id for update;
  if not found then
    raise exception 'UNIT_NOT_FOUND';
  end if;

  -- Tolak jika unit sudah terdaftar
  if exists (select 1 from public.registrations where unit_id = p_unit_id) then
    raise exception 'UNIT_ALREADY_REGISTERED';
  end if;

  -- Nomor pendaftaran otomatis berurutan: FC25-001, FC25-002, ...
  v_number := 'FC25-' || lpad(nextval('public.fc25_reg_seq')::text, 3, '0');

  insert into public.registrations(
    registration_number, unit_id,
    participant_1_name, participant_1_phone,
    participant_2_name, participant_2_phone
  ) values (
    v_number, p_unit_id,
    trim(p_p1_name), p_p1_phone,
    trim(p_p2_name), p_p2_phone
  ) returning * into v_reg;

  update public.units set status = 'registered' where id = p_unit_id;

  return v_reg;
exception
  when unique_violation then
    -- Jaring pengaman terakhir jika terjadi balapan (race condition)
    raise exception 'UNIT_ALREADY_REGISTERED';
end;
$$;

-- ---------- ROW LEVEL SECURITY ----------
alter table public.units enable row level security;
alter table public.registrations enable row level security;

-- Publik boleh MEMBACA daftar unit (untuk menampilkan status tersedia/terdaftar)
drop policy if exists "units_public_read" on public.units;
create policy "units_public_read" on public.units
  for select using (true);

-- Tabel registrations TIDAK punya policy publik => data peserta (No. HP)
-- tidak bisa dibaca publik. Hanya diakses lewat fungsi di atas & panel admin
-- (service role) di sisi server.

-- Izinkan pemanggilan fungsi pendaftaran oleh publik (lewat server aplikasi)
grant execute on function public.register_team(integer, text, text, text, text)
  to anon, authenticated;

-- (Opsional) aktifkan Realtime agar status unit ter-update langsung:
-- Supabase Dashboard > Database > Replication > tambahkan tabel "units".
