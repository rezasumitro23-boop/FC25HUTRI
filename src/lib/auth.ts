import crypto from "crypto";

const COOKIE_NAME = "fc25_admin";
const MAX_AGE_HOURS = 8;

function secret(): string {
  return process.env.ADMIN_SESSION_SECRET || "insecure-default-change-me";
}

function b64url(buf: Buffer): string {
  return buf.toString("base64url");
}

export function createSessionToken(username: string): string {
  const payload = JSON.stringify({
    u: username,
    exp: Date.now() + MAX_AGE_HOURS * 3600 * 1000,
  });
  const p = b64url(Buffer.from(payload, "utf8"));
  const sig = b64url(crypto.createHmac("sha256", secret()).update(p).digest());
  return `${p}.${sig}`;
}

export function verifySessionToken(token?: string | null): boolean {
  if (!token) return false;
  const parts = token.split(".");
  if (parts.length !== 2) return false;
  const [p, sig] = parts;
  const expected = b64url(crypto.createHmac("sha256", secret()).update(p).digest());
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return false;
  if (!crypto.timingSafeEqual(a, b)) return false;
  try {
    const data = JSON.parse(Buffer.from(p, "base64url").toString("utf8")) as {
      exp?: number;
    };
    if (typeof data.exp !== "number" || Date.now() > data.exp) return false;
    return true;
  } catch {
    return false;
  }
}

export const ADMIN_COOKIE = COOKIE_NAME;
export const ADMIN_MAX_AGE = MAX_AGE_HOURS * 3600;
