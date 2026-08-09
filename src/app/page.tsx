import Link from "next/link";
import { eventConfig } from "@/config/event";
import StatusBoard from "@/components/StatusBoard";
import { BallIcon, TrophyIcon, BracketIcon } from "@/components/Icons";

export default function HomePage() {
  return (
    <main className="relative min-h-screen">
      {/* Header */}
      <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-6">
        <div className="flex items-center gap-3">
          <BallIcon className="h-8 w-8 text-blood" />
          <span className="font-display text-lg tracking-widest text-chalk">FC25</span>
        </div>
        <Link
          href="/daftar"
          className="rounded-lg border border-gold/40 px-4 py-2 font-display text-sm tracking-wider text-gold transition hover:bg-gold/10"
        >
          DAFTAR
        </Link>
      </header>

      {/* Hero */}
      <section className="pitch-lines">
        <div className="mx-auto max-w-5xl px-5 pb-10 pt-6 sm:pt-10">
          <p className="font-display text-sm tracking-[0.35em] text-blood">
            {eventConfig.occasion.toUpperCase()}
          </p>

          <h1 className="mt-4 font-display text-6xl leading-[0.9] tracking-tight text-chalk sm:text-8xl">
            {eventConfig.eventName}
          </h1>
          <h2 className="mt-2 font-display text-2xl tracking-[0.2em] text-gold sm:text-4xl">
            {eventConfig.eventSubtitle}
          </h2>

          <div className="mt-6 inline-flex items-center gap-3 rounded-full border hairline bg-panel/60 px-5 py-2 backdrop-blur">
            <span className="font-display tracking-[0.25em] text-chalk">
              {eventConfig.tagline}
            </span>
          </div>

          {/* Info ringkas */}
          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            <InfoRow icon={<BallIcon className="h-5 w-5" />} title="1 Unit = 1 Tim" desc="Setiap unit hanya boleh satu tim" />
            <InfoRow icon={<BracketIcon className="h-5 w-5" />} title="1 Tim = 2 Peserta" desc="Wajib tepat dua pemain" />
            <InfoRow icon={<TrophyIcon className="h-5 w-5" />} title={`Kuota ${eventConfig.totalUnits} Tim`} desc="Berdasarkan ketersediaan unit" />
          </div>
        </div>
      </section>

      {/* Papan status + CTA */}
      <section className="mx-auto max-w-3xl px-5 pb-16">
        <div className="rounded-2xl border hairline bg-panel/50 p-6 backdrop-blur sm:p-8">
          <StatusBoard showCta />
          <p className="mt-6 text-center text-xs text-chalk/50">
            {eventConfig.eventDate} • {eventConfig.eventLocation}
          </p>
        </div>
      </section>

      <footer className="border-t hairline">
        <div className="mx-auto max-w-5xl px-5 py-6 text-center text-xs text-chalk/40">
          {eventConfig.committee}
          {eventConfig.contact ? ` • ${eventConfig.contact}` : ""}
        </div>
      </footer>
    </main>
  );
}

function InfoRow({
  icon,
  title,
  desc,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <div className="flex items-start gap-3 rounded-xl border hairline bg-panel/40 p-4">
      <span className="mt-0.5 text-gold">{icon}</span>
      <div>
        <p className="font-display tracking-wide text-chalk">{title}</p>
        <p className="text-sm text-chalk/60">{desc}</p>
      </div>
    </div>
  );
}
