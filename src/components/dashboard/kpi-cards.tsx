import type { DashboardKpis } from "@/lib/types";

type KpiCardsProps = {
  kpis: DashboardKpis;
  lang?: 'en' | 'pl';
};

export function KpiCards({ kpis, lang = "en" }: KpiCardsProps) {
  const labels = {
    locations: {
      label: lang === 'pl' ? "Wszystkie lokalizacje" : "Total Locations",
      hint: lang === 'pl' ? "Aktywne lokalizacje kuchni" : "Active kitchen sites",
    },
    compliant: {
      label: lang === 'pl' ? "Zgodne elementy" : "Compliant Items",
      hint: lang === 'pl' ? "Aktualne certyfikaty i kontrole" : "Current certificates and checks",
    },
    expiring: {
      label: lang === 'pl' ? "Wkrótce wygasa" : "Expiring Soon",
      hint: lang === 'pl' ? "Termin w ciągu 30 dni" : "Due within 30 days",
    },
    overdue: {
      label: lang === 'pl' ? "Zaległe / Brakujące" : "Overdue / Missing",
      hint: lang === 'pl' ? "Wymaga dokumentu lub serwisu" : "Needs a document or service",
    },
  };

  const cards = [
    {
      key: "locations",
      ...labels.locations,
      tone: "text-ink",
      value: (kpis: DashboardKpis) => String(kpis.totalLocations),
    },
    {
      key: "compliant",
      ...labels.compliant,
      tone: "text-accent",
      value: (kpis: DashboardKpis) => `${kpis.compliantPercent}%`,
    },
    {
      key: "expiring",
      ...labels.expiring,
      tone: "text-amber-700",
      value: (kpis: DashboardKpis) => String(kpis.expiringSoon),
    },
    {
      key: "overdue",
      ...labels.overdue,
      tone: "text-rose-700",
      value: (kpis: DashboardKpis) => String(kpis.overdueOrMissing),
    },
  ] as const;

  return (
    <section aria-label={lang === 'pl' ? "Podsumowanie zgodności" : "Compliance summary"}>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <li
            key={card.key}
            className="rounded-xl border border-line bg-card px-5 py-4 shadow-sm"
          >
            <p className="text-xs font-medium uppercase tracking-wide text-muted">{card.label}</p>
            <p className={`mt-2 text-3xl font-semibold tracking-tight ${card.tone}`}>
              {card.value(kpis)}
            </p>
            <p className="mt-1 text-sm text-muted">{card.hint}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
