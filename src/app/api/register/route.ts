import { NextResponse } from "next/server";
import { getAnonServerClient } from "@/lib/supabaseServer";
import { isValidName, isValidPhone, normalizePhone } from "@/lib/validation";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let body: {
    unitId?: number;
    p1Name?: string;
    p1Phone?: string;
    p2Name?: string;
    p2Phone?: string;
  };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Data tidak valid." }, { status: 400 });
  }

  const unitId = Number(body.unitId);
  const p1Name = (body.p1Name || "").trim();
  const p2Name = (body.p2Name || "").trim();
  const p1Phone = normalizePhone(body.p1Phone || "");
  const p2Phone = normalizePhone(body.p2Phone || "");

  // Validasi sisi server (jaring pengaman selain validasi frontend)
  if (!Number.isInteger(unitId) || unitId <= 0) {
    return NextResponse.json({ ok: false, error: "Unit belum dipilih." }, { status: 400 });
  }
  if (!isValidName(p1Name) || !isValidName(p2Name)) {
    return NextResponse.json({ ok: false, error: "Nama peserta minimal 3 karakter." }, { status: 400 });
  }
  if (!isValidPhone(p1Phone) || !isValidPhone(p2Phone)) {
    return NextResponse.json({ ok: false, error: "Nomor HP tidak valid." }, { status: 400 });
  }

  try {
    const sb = getAnonServerClient();
    const { data, error } = await sb.rpc("register_team", {
      p_unit_id: unitId,
      p_p1_name: p1Name,
      p_p1_phone: p1Phone,
      p_p2_name: p2Name,
      p_p2_phone: p2Phone,
    });

    if (error) {
      const msg = error.message || "";
      if (msg.includes("UNIT_ALREADY_REGISTERED")) {
        return NextResponse.json(
          { ok: false, error: "Unit ini sudah terdaftar dan tidak dapat melakukan pendaftaran kembali." },
          { status: 409 }
        );
      }
      if (msg.includes("UNIT_NOT_FOUND")) {
        return NextResponse.json({ ok: false, error: "Unit tidak ditemukan." }, { status: 404 });
      }
      if (msg.includes("INVALID_NAME")) {
        return NextResponse.json({ ok: false, error: "Nama peserta tidak valid." }, { status: 400 });
      }
      if (msg.includes("INVALID_PHONE")) {
        return NextResponse.json({ ok: false, error: "Nomor HP tidak valid." }, { status: 400 });
      }
      return NextResponse.json({ ok: false, error: "Pendaftaran gagal. Coba lagi." }, { status: 500 });
    }

    return NextResponse.json({ ok: true, registration: data });
  } catch {
    return NextResponse.json({ ok: false, error: "Server bermasalah. Coba lagi." }, { status: 500 });
  }
}
