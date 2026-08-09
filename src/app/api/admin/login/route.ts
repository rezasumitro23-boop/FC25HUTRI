import { NextResponse } from "next/server";
import { createSessionToken, ADMIN_COOKIE, ADMIN_MAX_AGE } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  let body: { username?: string; password?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Data tidak valid." }, { status: 400 });
  }

  const U = process.env.ADMIN_USERNAME;
  const P = process.env.ADMIN_PASSWORD;
  if (!U || !P) {
    return NextResponse.json(
      { ok: false, error: "Admin belum dikonfigurasi (ADMIN_USERNAME / ADMIN_PASSWORD)." },
      { status: 500 }
    );
  }

  if (body.username === U && body.password === P) {
    const token = createSessionToken(U);
    const res = NextResponse.json({ ok: true });
    res.cookies.set(ADMIN_COOKIE, token, {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: ADMIN_MAX_AGE,
    });
    return res;
  }

  return NextResponse.json({ ok: false, error: "Username atau password salah." }, { status: 401 });
}
