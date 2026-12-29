"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NavIcon } from "@/components/shell/icons";
import { translations, type Language } from "@/lib/i18n";
import { navItems as baseNavItems } from "@/components/shell/nav";

type SidebarProps = {
  open: boolean;
  onNavigate: () => void;
  lang?: Language;
};

function isActive(pathname: string, href: string) {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function Sidebar({ open, onNavigate, lang = 'en' }: SidebarProps) {
  const pathname = usePathname();
  const m = translations[lang].menu;

  const contractorsBase = baseNavItems.find((i) => i.href === "/contractors");
  const billingBase = baseNavItems.find((i) => i.href === "/billing");
  const navItems = [
    { href: "/", label: m.dashboard, icon: "dashboard" as const },
    { href: "/locations", label: m.locations, icon: "locations" as const },
    { href: "/equipment", label: m.equipmentTasks, icon: "equipment" as const },
    { href: "/documents", label: m.documents, icon: "documents" as const },
    { href: "/maintenance", label: m.maintenanceSchedule, icon: "maintenance" as const },
    {
      href: "/contractors",
      label: m.contractors || contractorsBase?.label || "Contractors",
      icon: "contractors" as const,
    },
    {
      href: "/billing",
      label: m.billing || billingBase?.label || "Billing & Plan",
      icon: "billing" as const,
    },
  ];

  return (
    <>
      <div
        className={`fixed inset-0 z-30 bg-ink/40 transition-opacity lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={onNavigate}
        aria-hidden={!open}
      />
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-line bg-card transition-transform lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center gap-3 border-b border-line px-5">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-ink text-sm font-semibold tracking-tight text-white">
            KC
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">KitchenCompliance</p>
            <p className="text-xs text-muted">Multi-site kitchens</p>
          </div>
        </div>
        <nav className="flex flex-1 flex-col gap-1 p-3" aria-label="Main">
          {navItems.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onNavigate}
                aria-current={active ? "page" : undefined}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                  active
                    ? "bg-accent-soft font-medium text-accent"
                    : "text-slate-600 hover:bg-canvas hover:text-ink"
                }`}
              >
                <NavIcon name={item.icon} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-line px-5 py-4">
          <p className="text-xs leading-5 text-muted">
            Protocols, inspections, and vendor certificates in one register.
          </p>
        </div>
      </aside>
    </>
  );
}
