import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { verifySessionToken, ADMIN_COOKIE } from "@/lib/auth";
import { getAdminServerClient } from "@/lib/supabaseServer";
import type { Registration, Unit } from "@/lib/types";
import AdminDashboard from "./AdminDashboard";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const token = cookies().get(ADMIN_COOKIE)?.value;
  if (!verifySessionToken(token)) {
    redirect("/admin/login");
  }

  const sb = getAdminServerClient();
  const [{ data: units }, { data: regs }] = await Promise.all([
    sb.from("units").select("id, unit_name, status").order("id"),
    sb
      .from("registrations")
      .select("*, units(unit_name)")
      .order("registered_at", { ascending: true }),
  ]);

  return (
    <AdminDashboard
      units={(units as Unit[]) ?? []}
      registrations={(regs as Registration[]) ?? []}
    />
  );
}
