import type { ComplianceStatus } from "@/lib/types";
import { translations, type Language } from "@/lib/i18n";

const statusClasses: Record<ComplianceStatus, string> = {
  compliant: "bg-accent-soft text-accent ring-emerald-600/15",
  expiring: "bg-amber-50 text-amber-800 ring-amber-600/15",
  due_today: "bg-orange-50 text-orange-800 ring-orange-600/15",
  overdue: "bg-rose-50 text-rose-700 ring-rose-600/15",
};

export function StatusBadge({
  status,
  lang = "en",
}: {
  status: ComplianceStatus;
  lang?: Language;
}) {
  const t = translations[lang].statuses;
  const labels: Record<ComplianceStatus, string> = {
    compliant: t.compliant,
    expiring: t.expiringSoon,
    due_today: t.dueToday,
    overdue: t.overdue,
  };

  const label = labels[status] || labels.compliant;
  const className = statusClasses[status] || statusClasses.compliant;

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset ${className}`}
    >
      {label}
    </span>
  );
}
