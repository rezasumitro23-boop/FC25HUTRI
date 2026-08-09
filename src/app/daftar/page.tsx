"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSupabaseBrowser } from "@/lib/supabaseClient";
import { eventConfig } from "@/config/event";
import { isValidName, isValidPhone, normalizePhone } from "@/lib/validation";
import type { Unit, BuktiPendaftaran } from "@/lib/types";
import { BallIcon } from "@/components/Icons";

type FormState = {
  unitId: number | null;
  p1Name: string;
  p1Phone: string;
  p2Name: string;
  p2Phone: string;
};

const EMPTY: FormState = {
  unitId: null,
  p1Name: "",
  p1Phone: "",
  p2Name: "",
  p2Phone: "",
};

export default function DaftarPage() {
  const router = useRouter();
  const [units, setUnits] = useState<Unit[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [showConfirm, setShowConfirm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);

  async function loadUnits() {
    try {
      const sb = getSupabaseBrowser();
      const { data, error } = await sb
        .from("units")
        .select("id, unit_name, status")
        .order("id");
      if (error) throw error;
      setUnits((data as Unit[]) ?? []);
    } catch {
      setBanner("Gagal memuat daftar unit. Periksa koneksi Anda.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUnits();
    const sb = getSupabaseBrowser();
    const channel = sb
      .channel("units-form")
      .on("postgres_changes", { event: "*", schema: "public", table: "units" }, () =>
        loadUnits()
      )
      .subscribe();
    return () => {
      sb.removeChannel(channel);
    };
  }, []);

  const registeredCount = units.filter((u) => u.status === "registered").length;
  const isFull = units.length > 0 && registeredCount >= units.length;
  const selectedUnit = useMemo(
    () => units.find((u) => u.id === form.unitId) ?? null,
    [units, form.unitId]
  );

  function update<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
  }

  function validate(): boolean {
    const e: Record<string, string> = {};
    if (!form.unitId) e.unitId = "Silakan pilih unit terlebih dahulu.";
    if (!isValidName(form.p1Name)) e.p1Name = "Nama minimal 3 karakter.";
    if (!isValidPhone(form.p1Phone)) e.p1Phone = "Nomor HP tidak valid (contoh: 0812xxxxxxx).";
    if (!isValidName(form.p2Name)) e.p2Name = "Nama minimal 3 karakter.";
    if (!isValidPhone(form.p2Phone)) e.p2Phone = "Nomor HP tidak valid (contoh: 0812xxxxxxx).";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function openConfirm() {
    setBanner(null);
    if (validate()) setShowConfirm(true);
  }

  async function submit() {
    if (submitting) return;
    setSubmitting(true);
    setBanner(null);
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          unitId: form.unitId,
          p1Name: form.p1Name.trim(),
          p1Phone: normalizePhone(form.p1Phone),
          p2Name: form.p2Name.trim(),
          p2Phone: normalizePhone(form.p2Phone),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setShowConfirm(false);
        setBanner(json.error || "Pendaftaran gagal. Silakan coba lagi.");
        loadUnits(); // segarkan status unit
        setSubmitting(false);
        return;
      }
      const bukti: BuktiPendaftaran = {
        registration_number: json.registration.registration_number,
        unit_name: selectedUnit?.unit_name ?? "",
        participant_1_name: json.registration.participant_1_name,
        participant_1_phone: json.registration.participant_1_phone,
        participant_2_name: json.registration.participant_2_name,
        participant_2_phone: json.registration.participant_2_phone,
        registered_at: json.registration.registered_at,
      };
      sessionStorage.setItem("fc25_bukti", JSON.stringify(bukti));
      router.push("/sukses");
    } catch {
      setShowConfirm(false);
      setBanner("Terjadi kesalahan jaringan. Silakan coba lagi.");
      setSubmitting(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-5 pb-20">
      {/* Header */}
      <div className="flex items-center justify-between py-6">
        <Link href="/" className="flex items-center gap-2 text-chalk/70 hover:text-chalk">
          <span>←</span>
          <span className="text-sm">Kembali</span>
        </Link>
        <div className="flex items-center gap-2">
          <BallIcon className="h-6 w-6 text-blood" />
          <span className="font-display tracking-widest text-chalk">FC25</span>
        </div>
      </div>

      <h1 className="font-display text-4xl tracking-tight text-chalk sm:text-5xl">
        PENDAFTARAN TIM
      </h1>
      <p className="mt-2 text-chalk/60">
        {eventConfig.tagline} • Kuota {eventConfig.totalUnits} Tim
      </p>

      {banner && (
        <div className="mt-5 rounded-xl border border-blood/50 bg-blood/10 px-4 py-3 text-sm text-chalk">
          {banner}
        </div>
      )}

      {isFull && (
        <div className="mt-6 rounded-xl border border-gold/40 bg-gold/10 p-6 text-center">
          <p className="font-display text-2xl text-gold">🏆 PENDAFTARAN TELAH DITUTUP</p>
          <p className="mt-2 text-chalk/80">Seluruh {units.length} Unit telah terdaftar.</p>
          <Link href="/" className="mt-4 inline-block text-sm text-gold underline">
            Kembali ke beranda
          </Link>
        </div>
      )}

      {!isFull && (
        <>
          {/* DATA TIM: pilih unit */}
          <section className="mt-8">
            <SectionTitle no="1" title="DATA TIM — Pilih Unit" />
            {errors.unitId && <p className="mb-2 text-sm text-blood">{errors.unitId}</p>}
            {loading ? (
              <p className="text-chalk/50">Memuat daftar unit…</p>
            ) : (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {units.map((u) => {
                  const taken = u.status === "registered";
                  const active = form.unitId === u.id;
                  return (
                    <button
                      key={u.id}
                      type="button"
                      disabled={taken}
                      onClick={() => update("unitId", u.id)}
                      className={[
                        "flex items-center justify-between rounded-xl border px-4 py-3 text-left transition",
                        taken
                          ? "cursor-not-allowed border-white/5 bg-white/[0.02] opacity-60"
                          : active
                            ? "border-gold bg-gold/10 shadow-goldglow"
                            : "hairline bg-panel/50 hover:border-blood/60 hover:bg-blood/5",
                      ].join(" ")}
                    >
                      <span className="flex items-center gap-3">
                        <span className="font-display text-sm text-chalk/40 w-6">{u.id}</span>
                        <span className={taken ? "text-chalk/50 line-through" : "text-chalk"}>
                          {u.unit_name}
                        </span>
                      </span>
                      <span className="text-xs font-medium">
                        {taken ? (
                          <span className="text-blood">🔴 SUDAH TERDAFTAR</span>
                        ) : (
                          <span className="text-green-400">🟢 TERSEDIA</span>
                        )}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>

          {/* PESERTA 1 */}
          <section className="mt-8">
            <SectionTitle no="2" title="PESERTA 1" />
            <Field
              label="Nama Lengkap"
              value={form.p1Name}
              onChange={(v) => update("p1Name", v)}
              error={errors.p1Name}
              placeholder="Nama peserta 1"
            />
            <Field
              label="Nomor HP"
              value={form.p1Phone}
              onChange={(v) => update("p1Phone", v)}
              error={errors.p1Phone}
              placeholder="08xxxxxxxxxx"
              inputMode="numeric"
            />
          </section>

          {/* PESERTA 2 */}
          <section className="mt-8">
            <SectionTitle no="3" title="PESERTA 2" />
            <Field
              label="Nama Lengkap"
              value={form.p2Name}
              onChange={(v) => update("p2Name", v)}
              error={errors.p2Name}
              placeholder="Nama peserta 2"
            />
            <Field
              label="Nomor HP"
              value={form.p2Phone}
              onChange={(v) => update("p2Phone", v)}
              error={errors.p2Phone}
              placeholder="08xxxxxxxxxx"
              inputMode="numeric"
            />
          </section>

          <button
            type="button"
            onClick={openConfirm}
            className="mt-10 w-full rounded-xl bg-blood px-8 py-4 font-display text-xl tracking-wider text-white shadow-glow transition hover:bg-bloodDark focus:outline-none focus-visible:ring-2 focus-visible:ring-gold"
          >
            LANJUT KE KONFIRMASI
          </button>
        </>
      )}

      {/* MODAL KONFIRMASI */}
      {showConfirm && selectedUnit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-gold/30 bg-panel p-6 shadow-goldglow">
            <h3 className="font-display text-2xl tracking-wide text-gold">
              KONFIRMASI PENDAFTARAN
            </h3>
            <div className="mt-5 space-y-3 text-sm">
              <ConfirmRow label="Unit" value={selectedUnit.unit_name} />
              <div className="rounded-lg border hairline bg-black/30 p-3">
                <p className="text-chalk/50 text-xs uppercase tracking-widest">Peserta 1</p>
                <p className="text-chalk">{form.p1Name}</p>
                <p className="text-chalk/60">{normalizePhone(form.p1Phone)}</p>
              </div>
              <div className="rounded-lg border hairline bg-black/30 p-3">
                <p className="text-chalk/50 text-xs uppercase tracking-widest">Peserta 2</p>
                <p className="text-chalk">{form.p2Name}</p>
                <p className="text-chalk/60">{normalizePhone(form.p2Phone)}</p>
              </div>
            </div>
            <p className="mt-5 text-center text-chalk/80">Apakah data pendaftaran sudah benar?</p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setShowConfirm(false)}
                disabled={submitting}
                className="rounded-xl border hairline px-4 py-3 text-chalk transition hover:bg-white/5 disabled:opacity-50"
              >
                Kembali
              </button>
              <button
                type="button"
                onClick={submit}
                disabled={submitting}
                className="rounded-xl bg-blood px-4 py-3 font-display tracking-wider text-white transition hover:bg-bloodDark disabled:opacity-60"
              >
                {submitting ? "MENYIMPAN…" : "KONFIRMASI"}
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function SectionTitle({ no, title }: { no: string; title: string }) {
  return (
    <div className="mb-4 flex items-center gap-3">
      <span className="flex h-8 w-8 items-center justify-center rounded-md bg-blood/15 font-display text-blood">
        {no}
      </span>
      <h2 className="font-display text-lg tracking-widest text-chalk">{title}</h2>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  error,
  placeholder,
  inputMode,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  error?: string;
  placeholder?: string;
  inputMode?: "numeric" | "text";
}) {
  return (
    <div className="mb-4">
      <label className="mb-1 block text-sm text-chalk/70">{label}</label>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        inputMode={inputMode}
        className={[
          "w-full rounded-xl border bg-black/30 px-4 py-3 text-chalk outline-none transition placeholder:text-chalk/30",
          error ? "border-blood" : "hairline focus:border-gold",
        ].join(" ")}
      />
      {error && <p className="mt-1 text-sm text-blood">{error}</p>}
    </div>
  );
}

function ConfirmRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between rounded-lg border border-gold/20 bg-gold/5 px-3 py-2">
      <span className="text-chalk/60">{label}</span>
      <span className="font-display tracking-wide text-gold">{value}</span>
    </div>
  );
}
