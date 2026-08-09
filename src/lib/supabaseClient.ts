"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let _client: SupabaseClient | null = null;

// Client publik (anon) untuk membaca daftar unit di browser.
export function getSupabaseBrowser(): SupabaseClient {
  if (!_client) {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!url || !anon) {
      throw new Error("Konfigurasi Supabase belum lengkap (NEXT_PUBLIC_SUPABASE_URL / ANON_KEY).");
    }
    _client = createClient(url, anon, { auth: { persistSession: false } });
  }
  return _client;
}
