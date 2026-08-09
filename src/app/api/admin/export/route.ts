import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifySessionToken, ADMIN_COOKIE } from "@/lib/auth";
import { getAdminServerClient } from "@/lib/supabaseServer";
import type { Registration } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function csvCell(v: string | number | null | undefined): string {
  const s = String(v ?? "");
  // Cegah masalah koma/kutip di Excel
  if (/[",\n;]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

export async function GET() {
  const token = cookies().get(ADMIN_COOKIE)?.value;
  if (!verifySessionToken(token)) {
    return NextResponse.json({ ok: false, error: "Tidak diizinkan." }, { status: 401 });
  }

  try {
    const sb = getAdminServerClient();
    const { data, error } = await sb
      .from("registrations")
      .select("*, units(unit_name)")
      .order("registered_at", { ascending: true });
    if (error) throw error;

    const rows = (data as Registration[]) ?? [];
    const header = [
      "No",
      "No. Pendaftaran",
      "Unit",
      "Peserta 1",
      "No HP Peserta 1",
      "Peserta 2",
      "No HP Peserta 2",
      "Waktu Daftar",
    ];

    const lines = [header.map(csvCell).join(",")];
    rows.forEach((r, i) => {
      lines.push(
        [
          i + 1,
          r.registration_number,
          r.units?.unit_name ?? r.unit_id,
          r.participant_1_name,
          r.participant_1_phone,
          r.participant_2_name,
          r.participant_2_phone,
          new Date(r.registered_at).toLocaleString("id-ID"),
        ]
          .map(csvCell)
          .join(",")
      );
    });

    // BOM UTF-8 agar Excel membaca karakter Indonesia dengan benar
    const csv = "\uFEFF" + lines.join("\r\n");
    const filename = `pendaftaran-fc25-${new Date().toISOString().slice(0, 10)}.csv`;

    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="${filename}"`,
      },
    });
  } catch {
    return NextResponse.json({ ok: false, error: "Gagal mengekspor." }, { status: 500 });
  }
}
