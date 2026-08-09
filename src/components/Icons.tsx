import React from "react";

// Bola sepak generik (bukan aset berhak cipta)
export function BallIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <circle cx="32" cy="32" r="29" fill="none" stroke="currentColor" strokeWidth="3" />
      <path
        d="M32 14l10 7-4 12H26l-4-12z"
        fill="currentColor"
        opacity="0.9"
      />
      <path
        d="M32 14l10 7M32 14L22 21M42 21l7 9M22 21l-7 9M38 33l6 11M26 33l-6 11M38 33l-6 16M26 33l6 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        opacity="0.55"
      />
    </svg>
  );
}

// Lencana/emblem trophy generik
export function TrophyIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path
        d="M14 8h20v6a10 10 0 01-20 0V8z"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
      />
      <path d="M34 10h6v3a7 7 0 01-7 7M14 10H8v3a7 7 0 007 7" fill="none" stroke="currentColor" strokeWidth="3" />
      <path d="M24 24v8M18 40h12M20 32h8l1 8H19z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
    </svg>
  );
}

export function BracketIcon({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
      <path
        d="M6 10h10v10h10M6 38h10V28h10M26 15h6v18h-6M32 24h10"
        fill="none"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
