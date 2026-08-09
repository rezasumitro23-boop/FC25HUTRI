import { createClient, type SupabaseClient } from "@supabase/supabase-js";

// Client anon di sisi server (untuk memanggil RPC pendaftaran).
export function getAnonServerClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) throw new Error("Supabase env belum diset (URL / ANON_KEY).");
  return createClient(url, anon, { auth: { persistSession: false } });
}

// Client service-role (HANYA di server) untuk panel admin: baca semua & hapus.
export function getAdminServerClient(): SupabaseClient {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const service = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !service) throw new Error("Supabase env belum diset (URL / SERVICE_ROLE_KEY).");
  return createClient(url, service, { auth: { persistSession: false } });
}
