// Validasi bersama frontend & backend.

export function normalizePhone(input: string): string {
  return (input || "").replace(/\D/g, "");
}

export function isValidName(name: string): boolean {
  return typeof name === "string" && name.trim().length >= 3;
}

// Format nomor HP Indonesia: diawali 0 atau 62, total 10-15 digit.
export function isValidPhone(input: string): boolean {
  const d = normalizePhone(input);
  return /^(0|62)\d{8,13}$/.test(d);
}
