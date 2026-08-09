"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { eventConfig } from "@/config/event";
import type { BuktiPendaftaran } from "@/lib/types";
import { BallIcon, TrophyIcon } from "@/components/Icons";

export default function SuksesPage() {
  const [bukti, setBukti] = useState<BuktiPendaftaran | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("fc25_bukti");
      if (raw) setBukti(JSON.parse(raw) as BuktiPendaftaran);
    } catch {
      /* abaikan */
    }
    setLoaded(true);
  }, []);

  if (loaded && !bukti) {
    return (
      <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-5 text-center">
        <p className="text-chalk/70">
          Data bukti tidak ditemukan. Kemungkinan halaman dibuka ulang di perangkat lain.
        </p>
        <Link href="/" className="mt-4 text-gold underline">
          Kembali ke beranda
        </Link>
      </main>
    );
  }

  if (!bukti) return null;

  const tanggal = new Date(bukti.registered_at).toLocaleString("id-ID", {
    dateStyle: "long",
    timeStyle: "short",
  });

  return (
    <main className="mx-auto max-w-lg px-5 py-10">
      <div className="text-center no-print">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gold/15">
          <TrophyIcon className="h-9 w-9 text-gold" />
        </div>
        <h1 className="font-display text-4xl tracking-tight text-chalk">
          🎉 PENDAFTARAN BERHASIL!
        </h1>
        <p className="mt-3 rounded-xl border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm text-green-300">
          Pendaftaran berhasil! Unit Anda telah diamankan untuk 1 tim.
        </p>
      </div>

      {/* KARTU BUKTI (area cetak) */}
      <div className="print-area mt-6 overflow-hidden rounded-2xl border border-gold/30 bg-panel">
        <div className="flex items-center justify-between border-b border-gold/20 bg-gradient-to-r from-bloodDark/40 to-transparent px-6 py-4">
          <div className="flex items-center gap-2">
            <BallIcon className="h-6 w-6 text-blood" />
            <span className="font-display tracking-widest text-chalk">
              {eventConfig.eventName}
            </span>
          </div>
          <span className="font-display text-xs tracking-widest text-gold">
            BUKTI PENDAFTARAN
          </span>
        </div>

        <div className="px-6 py-6">
          <p className="text-xs uppercase tracking-widest text-chalk/50">Nomor Pendaftaran</p>
          <p className="font-display text-4xl tracking-wider text-gold">
            {bukti.registration_number}
          </p>

          <div className="mt-5 rounded-xl border hairline bg-black/20 px-4 py-3">
            <p className="text-xs uppercase tracking-widest text-chalk/50">Unit</p>
            <p className="font-display text-xl tracking-wide text-chalk">{bukti.unit_name}</p>
          </div>

          <div className="mt-4 grid grid-cols-1 gap-3">
            <PersonBlock
              title="Peserta 1"
              name={bukti.participant_1_name}
              phone={bukti.participant_1_phone}
            />
            <PersonBlock
              title="Peserta 2"
              name={bukti.participant_2_name}
              phone={bukti.participant_2_phone}
            />
          </div>

          <p className="mt-5 text-xs text-chalk/50">
            Waktu daftar: {tanggal}
            <br />
            {eventConfig.eventName} • {eventConfig.eventSubtitle} • {eventConfig.eventLocation}
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-3 no-print sm:grid-cols-2">
        <button
          type="button"
          onClick={() => window.print()}
          className="rounded-xl bg-gold px-6 py-3 font-display tracking-wider text-black transition hover:bg-gold/90"
        >
          SIMPAN / CETAK BUKTI
        </button>
        <Link
          href="/"
          className="rounded-xl border hairline px-6 py-3 text-center font-display tracking-wider text-chalk transition hover:bg-white/5"
        >
          KEMBALI KE BERANDA
        </Link>
      </div>
    </main>
  );
}

function PersonBlock({
  title,
  name,
  phone,
}: {
  title: string;
  name: string;
  phone: string;
}) {
  return (
    <div className="rounded-xl border hairline bg-black/20 px-4 py-3">
      <p className="text-xs uppercase tracking-widest text-chalk/50">{title}</p>
      <p className="text-chalk">{name}</p>
      <p className="text-sm text-chalk/60">{phone}</p>
    </div>
  );
}
