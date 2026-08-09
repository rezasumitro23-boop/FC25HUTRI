"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Registration, Unit } from "@/lib/types";
import { eventConfig } from "@/config/event";

export default function AdminDashboard({
  units,
  registrations,
}: {
  units: Unit[];
  registrations: Registration[];
}) {
  const router = useRouter();
  const [query, setQuery] = useState("");
  const [detail, setDetail] = useState<Registration | null>(null);
  const [busyId, setBusyId] = useState<number | null>(null);

  const totalUnits = units.length || eventConfig.totalUnits;
  const registeredUnits = units.filter((u) => u.status === "registered").length;
  const availableUnits = totalUnits - registeredUnits;
  const totalTeams = registrations.length;
  const totalPlayers = totalTeams * eventConfig.playersPerTeam;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return registrations;
    return registrations.filter((r) => {
      const unit = (r.units?.unit_name ?? "").toLowerCase();
      return (
        unit.includes(q) ||
        r.registration_number.toLowerCase().includes(q) ||
        r.participant_1_name.toLowerCase().includes(q) ||
        r.participant_2_name.toLowerCase().includes(q) ||
        r.participant_1_phone.includes(q) ||
        r.participant_2_phone.includes(q)
      );
    });
  }, [query, registrations]);

  async function hapus(r: Registration) {
    if (!confirm(`Hapus pendaftaran ${r.registration_number} (${r.units?.unit_name})?`)) return;
    setBusyId(r.id);
    try {
      const res = await fetch(`/api/admin/registrations?id=${r.id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        alert(json.error || "Gagal menghapus.");
        setBusyId(null);
        return;
      }
      setDetail(null);
      router.refresh();
    } catch {
      alert("Kesalahan jaringan.");
    } finally {
      setBusyId(null);
    }
  }

  async function logout() {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl tracking-widest text-chalk">PANEL ADMIN</h1>
          <p className="text-sm text-chalk/50">{eventConfig.eventName} — {eventConfig.eventSubtitle}</p>
        </div>
        <div className="flex gap-2">
          <a
            href="/api/admin/export"
            className="rounded-lg bg-gold px-4 py-2 font-display text-sm tracking-wider text-black transition hover:bg-gold/90"
          >
            EXPORT CSV / EXCEL
          </a>
          <button
            type="button"
            onClick={logout}
            className="rounded-lg border hairline px-4 py-2 text-sm text-chalk transition hover:bg-white/5"
          >
            Keluar
          </button>
        </div>
      </div>

      {/* Statistik */}
      <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-5">
        <StatCard label="Total Unit" value={totalUnits} />
        <StatCard label="Unit Terdaftar" value={registeredUnits} tone="blood" />
        <StatCard label="Unit Tersedia" value={availableUnits} tone="gold" />
        <StatCard label="Total Tim" value={totalTeams} />
        <StatCard label="Total Peserta" value={totalPlayers} />
      </div>

      {/* Pencarian */}
      <div className="mt-6">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Cari berdasarkan unit, nama peserta, no. HP, atau no. pendaftaran…"
          className="w-full rounded-xl border hairline bg-black/30 px-4 py-3 text-chalk outline-none placeholder:text-chalk/30 focus:border-gold"
        />
      </div>

      {/* Tabel */}
      <div className="mt-4 overflow-x-auto rounded-xl border hairline">
        <table className="min-w-full text-sm">
          <thead className="bg-white/5 text-left text-chalk/60">
            <tr>
              <Th>No</Th>
              <Th>No. Pendaftaran</Th>
              <Th>Unit</Th>
              <Th>Peserta 1</Th>
              <Th>No HP</Th>
              <Th>Peserta 2</Th>
              <Th>No HP</Th>
              <Th>Waktu Daftar</Th>
              <Th>Aksi</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={9} className="px-4 py-8 text-center text-chalk/40">
                  Belum ada pendaftaran.
                </td>
              </tr>
            ) : (
              filtered.map((r, i) => (
                <tr key={r.id} className="border-t hairline hover:bg-white/[0.03]">
                  <Td>{i + 1}</Td>
                  <Td className="font-display tracking-wider text-gold">{r.registration_number}</Td>
                  <Td>{r.units?.unit_name ?? r.unit_id}</Td>
                  <Td>{r.participant_1_name}</Td>
                  <Td className="text-chalk/60">{r.participant_1_phone}</Td>
                  <Td>{r.participant_2_name}</Td>
                  <Td className="text-chalk/60">{r.participant_2_phone}</Td>
                  <Td className="whitespace-nowrap text-chalk/60">
                    {new Date(r.registered_at).toLocaleString("id-ID")}
                  </Td>
                  <Td>
                    <div className="flex gap-2 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => setDetail(r)}
                        className="rounded-md border hairline px-2 py-1 text-xs text-chalk hover:bg-white/5"
                      >
                        Detail
                      </button>
                      <button
                        type="button"
                        disabled={busyId === r.id}
                        onClick={() => hapus(r)}
                        className="rounded-md border border-blood/40 px-2 py-1 text-xs text-blood hover:bg-blood/10 disabled:opacity-50"
                      >
                        {busyId === r.id ? "…" : "Hapus"}
                      </button>
                    </div>
                  </Td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <p className="mt-3 text-xs text-chalk/40">
        Menampilkan {filtered.length} dari {registrations.length} pendaftaran.
      </p>

      {/* Modal detail */}
      {detail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={() => setDetail(null)}
        >
          <div
            className="w-full max-w-md rounded-2xl border border-gold/30 bg-panel p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display text-xl tracking-wide text-gold">
                {detail.registration_number}
              </h3>
              <button onClick={() => setDetail(null)} className="text-chalk/50 hover:text-chalk">
                ✕
              </button>
            </div>
            <div className="mt-4 space-y-3 text-sm">
              <Row label="Unit" value={detail.units?.unit_name ?? String(detail.unit_id)} />
              <Row label="Peserta 1" value={`${detail.participant_1_name} — ${detail.participant_1_phone}`} />
              <Row label="Peserta 2" value={`${detail.participant_2_name} — ${detail.participant_2_phone}`} />
              <Row label="Waktu Daftar" value={new Date(detail.registered_at).toLocaleString("id-ID")} />
            </div>
            <button
              type="button"
              disabled={busyId === detail.id}
              onClick={() => hapus(detail)}
              className="mt-5 w-full rounded-xl border border-blood/40 px-4 py-2 text-blood hover:bg-blood/10 disabled:opacity-50"
            >
              Hapus Pendaftaran Ini
            </button>
          </div>
        </div>
      )}
    </main>
  );
}

function StatCard({
  label,
  value,
  tone,
}: {
  label: string;
  value: number;
  tone?: "blood" | "gold";
}) {
  const color = tone === "blood" ? "text-blood" : tone === "gold" ? "text-gold" : "text-chalk";
  return (
    <div className="rounded-xl border hairline bg-panel/60 px-3 py-4 text-center">
      <div className={`font-display text-3xl ${color}`}>{value}</div>
      <div className="mt-1 text-[10px] uppercase tracking-widest text-chalk/60">{label}</div>
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return <th className="px-3 py-3 font-medium">{children}</th>;
}
function Td({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return <td className={`px-3 py-3 ${className}`}>{children}</td>;
}
function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4 rounded-lg border hairline bg-black/20 px-3 py-2">
      <span className="text-chalk/50">{label}</span>
      <span className="text-right text-chalk">{value}</span>
    </div>
  );
}
