import type { Metadata } from "next";
import { cookies } from "next/headers";
import { ADMIN_COOKIE, isAdmin } from "@/lib/auth";
import { Section } from "@/components/ui";
import AdminLogin from "@/components/AdminLogin";
import AdminDashboard from "@/components/AdminDashboard";

export const metadata: Metadata = {
  title: "Clinic Admin",
  description: "Private admin dashboard for Dr Deepika Chandra Clinic.",
  robots: { index: false, follow: false },
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const store = await cookies();
  const cookieValue = store.get(ADMIN_COOKIE)?.value || "";
  const authed = isAdmin(new Request("http://localhost/admin", {
    headers: { cookie: `${ADMIN_COOKIE}=${cookieValue}` },
  }));
  return (
    <Section>
      {authed ? <AdminDashboard /> : <AdminLogin />}
    </Section>
  );
}
