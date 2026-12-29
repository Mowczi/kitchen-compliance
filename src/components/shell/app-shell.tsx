"use client";

import { useState } from "react";
import { Header } from "@/components/shell/header";
import { Sidebar } from "@/components/shell/sidebar";
import type { Organization, UserProfile } from "@/lib/types";
import type { Language } from "@/lib/i18n";

type AppShellProps = {
  organization: Organization;
  user: UserProfile;
  lang?: Language;
  children: React.ReactNode;
};

export function AppShell({ organization, user, lang = 'en', children }: AppShellProps) {
  const [navOpen, setNavOpen] = useState(false);

  return (
    <div className="min-h-full bg-canvas text-ink">
      <Sidebar open={navOpen} onNavigate={() => setNavOpen(false)} lang={lang} />
      <div className="lg:pl-64">
        <Header
          organization={organization}
          user={user}
          lang={lang}
          onOpenMenu={() => setNavOpen(true)}
        />
        <main className="px-4 py-6 sm:px-6 lg:px-8">{children}</main>
      </div>
    </div>
  );
}
