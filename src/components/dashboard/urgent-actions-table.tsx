import { StatusBadge } from "@/components/dashboard/status-badge";
import { UploadPdfButton } from "@/components/dashboard/upload-pdf-button";
import { formatDueDate } from "@/lib/format";
import type { ComplianceAction } from "@/lib/types";

type UrgentActionsTableProps = {
  actions: ComplianceAction[];
  lang?: 'en' | 'pl';
};

export function UrgentActionsTable({ actions, lang = "en" }: UrgentActionsTableProps) {
  return (
    <section className="overflow-hidden rounded-xl border border-line bg-card shadow-sm">
      <div className="flex flex-col gap-1 border-b border-line px-5 py-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-base font-semibold text-ink">
            {lang === 'pl' ? "Pilne działania compliance" : "Urgent Compliance Actions"}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {lang === 'pl'
              ? "Zaległe usługi i certyfikaty wygasające w ciągu 30 dni."
              : "Overdue services and certificates that expire within 30 days."}
          </p>
        </div>
        <p className="text-sm text-muted">
          {lang === 'pl' ? `${actions.length} otwarte elementy` : `${actions.length} open items`}
        </p>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="text-xs font-medium uppercase tracking-wide text-muted">
            <tr className="border-b border-line bg-canvas/50">
              <th scope="col" className="px-5 py-3 font-medium">
                {lang === 'pl' ? "Lokalizacja" : "Location"}
              </th>
              <th scope="col" className="px-5 py-3 font-medium">
                {lang === 'pl' ? "Wymóg / Sprzęt" : "Requirement / Equipment"}
              </th>
              <th scope="col" className="px-5 py-3 font-medium">
                {lang === 'pl' ? "Dostawca" : "Vendor"}
              </th>
              <th scope="col" className="px-5 py-3 font-medium">
                {lang === 'pl' ? "Termin" : "Due Date"}
              </th>
              <th scope="col" className="px-5 py-3 font-medium">
                {lang === 'pl' ? "Status" : "Status"}
              </th>
              <th scope="col" className="px-5 py-3 font-medium">
                <span className="sr-only">{lang === 'pl' ? "Dokument" : "Document"}</span>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {actions.map((action) => (
              <tr key={action.id} className="align-top">
                <td className="whitespace-nowrap px-5 py-4 font-medium text-ink">
                  {action.locationName}
                </td>
                <td className="min-w-56 px-5 py-4 text-ink">{action.requirement}</td>
                <td className="whitespace-nowrap px-5 py-4 text-slate-600">{action.vendorName}</td>
                <td
                  className={`whitespace-nowrap px-5 py-4 ${
                    action.status === "overdue" ? "font-medium text-rose-700" : "text-slate-600"
                  }`}
                >
                  {formatDueDate(action.dueDate)}
                </td>
                <td className="whitespace-nowrap px-5 py-4">
                  <StatusBadge status={action.status} lang={lang} />
                </td>
                <td className="px-5 py-4">
                  <UploadPdfButton actionId={action.id} requirement={action.requirement} lang={lang} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
