"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getSupabaseBrowser } from "@/lib/supabaseClient";
import { eventConfig } from "@/config/event";

type Counts = { total: number; registered: number; available: number };

export default function StatusBoard({ showCta = false }: { showCta?: boolean }) {
  const [counts, setCounts] = useState<Counts | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    try {
      const sb = getSupabaseBrowser();
      const { data, error } = await sb.from("units").select("status");
      if (error) throw error;
      const total = data?.length ?? 0;
      const registered = (data ?? []).filter((u) => u.status === "registered").length;
      setCounts({ total, registered, available: total - registered });
      setError(null);
    } catch {
      setError("Gagal memuat status. Periksa koneksi atau konfigurasi.");
    }
  }

  useEffect(() => {
    load();
    // Realtime: perbarui otomatis ketika ada perubahan pada tabel units.
    const sb = getSupabaseBrowser();
    const channel = sb
      .channel("units-status")
      .on("postgres_changes", { event: "*", schema: "public", table: "units" }, () => load())
      .subscribe();
    // Cadangan: refresh berkala tiap 20 detik.
    const t = setInterval(load, 20000);
    return () => {
      sb.removeChannel(channel);
      clearInterval(t);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const total = counts?.total ?? eventConfig.totalUnits;
  const registered = counts?.registered ?? 0;
  const available = counts?.available ?? total;
  const pct = total > 0 ? Math.round((registered / total) * 100) : 0;
  const isFull = counts !== null && registered >= total && total > 0;

  return (
    <div className="w-full">
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <Stat label="Total Unit" value={total} tone="chalk" />
        <Stat label="Terdaftar" value={registered} tone="blood" />
        <Stat label="Tersedia" value={available} tone="gold" />
      </div>

      <div className="mt-5">
        <div className="flex items-center justify-between text-xs sm:text-sm text-chalk/70 mb-2">
          <span className="font-display tracking-wider">PROGRES KUOTA</span>
          <span className="font-display tracking-wider">
            {registered}/{total} UNIT TERDAFTAR
          </span>
        </div>
        <div className="h-4 w-full rounded-full bg-white/5 ring-1 ring-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-bloodDark via-blood to-gold transition-all duration-500"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {error && <p className="mt-4 text-sm text-blood">{error}</p>}

      {showCta && (
        <div className="mt-8">
          {isFull ? (
            <div className="rounded-xl border border-gold/40 bg-gold/10 p-6 text-center">
              <p className="font-display text-2xl text-gold">🏆 PENDAFTARAN TELAH DITUTUP</p>
              <p className="mt-2 text-chalk/80">
                Seluruh {total} Unit telah terdaftar. Terima kasih atas antusiasmenya.
              </p>
            </div>
          ) : (
            <Link
              href="/daftar"
              className="group inline-flex w-full items-center justify-center gap-3 rounded-xl bg-blood px-8 py-4 font-display text-xl tracking-wider text-white shadow-glow transition hover:bg-bloodDark focus:outline-none focus-visible:ring-2 focus-visible:ring-gold sm:w-auto"
            >
              DAFTAR SEKARANG
              <span className="transition-transform group-hover:translate-x-1">→</span>
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

function Stat({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone: "chalk" | "blood" | "gold";
}) {
  const color =
    tone === "blood" ? "text-blood" : tone === "gold" ? "text-gold" : "text-chalk";
  return (
    <div className="rounded-xl border hairline bg-panel/60 px-3 py-4 text-center backdrop-blur">
      <div className={`font-display text-3xl sm:text-4xl leading-none ${color}`}>
        {value}
      </div>
      <div className="mt-1 text-[10px] sm:text-xs uppercase tracking-widest text-chalk/60">
        {label}
      </div>
    </div>
  );
}
