import { AppShell } from "@/components/shell/app-shell";
import { getDashboardData } from "@/lib/demo-data";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { connection } from "next/server";
import { cookies } from "next/headers";
import type { Language } from "@/lib/i18n";
import LanguageSwitcher from "@/components/LanguageSwitcher";

export const instant = false;

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();
  const cookieStore = await cookies();
  const langCookie = cookieStore.get("lang")?.value;
  const lang: Language = langCookie === "pl" || langCookie === "en" ? langCookie : "en";

  const supabase = await createClient();
  const { data: { user: authUser } } = await supabase.auth.getUser();

  if (!authUser) {
    redirect("/login");
  }

  // Still using demo data for organization, override user with authUser email
  const { organization, user: demoUser } = getDashboardData();
  const email = authUser.email || "";
  const user = {
    ...demoUser,
    name: email,
    email: email,
    initials: email.substring(0, 2).toUpperCase(),
  };

  return (
    <AppShell organization={organization} user={user} lang={lang}>
      <Suspense fallback={<div className="p-8 text-center text-muted">Loading...</div>}>
        {children}
      </Suspense>
    </AppShell>
  );
}
