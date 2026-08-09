import type { Metadata } from "next";
import { eventConfig } from "@/config/event";
import "./globals.css";

export const metadata: Metadata = {
  title: `${eventConfig.eventName} — ${eventConfig.eventSubtitle}`,
  description: `Pendaftaran ${eventConfig.eventName}. ${eventConfig.tagline}`,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link
          href="https://fonts.googleapis.com/css2?family=Oswald:wght@400;500;600;700&family=Sora:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>{children}</body>
    </html>
  );
}
