import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { verifySessionToken, ADMIN_COOKIE } from "@/lib/auth";
import { getAdminServerClient } from "@/lib/supabaseServer";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function authed(): boolean {
  const token = cookies().get(ADMIN_COOKIE)?.value;
  return verifySessionToken(token);
}

// Hapus pendaftaran berdasarkan id, lalu kembalikan status unit ke available.
export async function DELETE(req: Request) {
  if (!authed()) return NextResponse.json({ ok: false, error: "Tidak diizinkan." }, { status: 401 });

  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ ok: false, error: "ID tidak valid." }, { status: 400 });
  }

  try {
    const sb = getAdminServerClient();
    const { data: reg, error: getErr } = await sb
      .from("registrations")
      .select("unit_id")
      .eq("id", id)
      .single();
    if (getErr || !reg) {
      return NextResponse.json({ ok: false, error: "Data tidak ditemukan." }, { status: 404 });
    }

    const { error: delErr } = await sb.from("registrations").delete().eq("id", id);
    if (delErr) throw delErr;

    await sb.from("units").update({ status: "available" }).eq("id", reg.unit_id);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ ok: false, error: "Gagal menghapus." }, { status: 500 });
  }
}
