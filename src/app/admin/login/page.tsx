"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { eventConfig } from "@/config/event";

export default function AdminLoginPage() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function submit() {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const json = await res.json();
      if (!res.ok || !json.ok) {
        setError(json.error || "Gagal masuk.");
        setLoading(false);
        return;
      }
      router.replace("/admin");
    } catch {
      setError("Kesalahan jaringan.");
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-sm flex-col justify-center px-5">
      <h1 className="font-display text-3xl tracking-widest text-chalk">PANEL ADMIN</h1>
      <p className="mt-1 text-sm text-chalk/50">{eventConfig.eventName}</p>

      <div className="mt-6 space-y-4">
        <div>
          <label className="mb-1 block text-sm text-chalk/70">Username</label>
          <input
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            className="w-full rounded-xl border hairline bg-black/30 px-4 py-3 text-chalk outline-none focus:border-gold"
            autoComplete="username"
          />
        </div>
        <div>
          <label className="mb-1 block text-sm text-chalk/70">Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            className="w-full rounded-xl border hairline bg-black/30 px-4 py-3 text-chalk outline-none focus:border-gold"
            autoComplete="current-password"
          />
        </div>
        {error && <p className="text-sm text-blood">{error}</p>}
        <button
          type="button"
          onClick={submit}
          disabled={loading}
          className="w-full rounded-xl bg-blood px-6 py-3 font-display tracking-wider text-white transition hover:bg-bloodDark disabled:opacity-60"
        >
          {loading ? "MEMPROSES…" : "MASUK"}
        </button>
      </div>
    </main>
  );
}
