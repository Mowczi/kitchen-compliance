import { connection } from 'next/server'
import { cookies } from 'next/headers'
import { createClient } from '@/lib/supabase/server'
import { KpiCards } from "@/components/dashboard/kpi-cards";
import { UrgentActionsTable } from "@/components/dashboard/urgent-actions-table";
import { ReportActions } from "@/components/dashboard/report-actions";
import { SendEmailAlertButton } from "@/components/SendEmailAlertButton";
import { StatusBadge } from "@/components/dashboard/status-badge";
import type { DashboardData, ComplianceStatus } from "@/lib/types";
import { calculateComplianceStatus } from "@/lib/format";
import { getLangFromCookie, translations } from "@/lib/i18n";

export default async function DashboardPage() {
  await connection()
  const cookieStore = await cookies()
  const lang = getLangFromCookie(cookieStore.get('lang')?.value)
  const t = translations[lang]

  let dashboardData: DashboardData = {
    organization: { id: '', name: '' },
    user: { id: '', name: '', role: '', initials: '' },
    kpis: {
      totalLocations: 0,
      compliantPercent: 0,
      expiringSoon: 0,
      overdueOrMissing: 0,
    },
    urgentActions: [],
  }
  let locs: any[] = []
  let equipment: any[] = []
  let maintenance: any[] = []
  let documents: any[] = []
  let unassignedLocations: any[] = []
  let overdueActionsCount = 0

  try {
    const supabase = await createClient()

    const [locRes, eqRes, maintRes, docRes] = await Promise.all([
      supabase.from('locations').select('*'),
      supabase.from('equipment').select('*, locations(name)'),
      supabase.from('maintenance_records').select('*, equipment(name, location_id, locations(name))'),
      supabase.from('documents').select('*'),
    ])

    locs = locRes.data || []
    equipment = (eqRes.data || []).map((e: any) => ({
      ...e,
      status: calculateComplianceStatus(e.created_at ? e.created_at.split('T')[0] : undefined),
    }))
    maintenance = (maintRes.data || []).map((m: any) => ({
      ...m,
      status: calculateComplianceStatus(m.service_date || m.due_date),
    }))
    documents = docRes.data || []

    // Detect unassigned locations (locations without equipment and without documents)
    unassignedLocations = locs.filter((loc: any) => {
      const hasEq = equipment.some((e: any) => e.location_id === loc.id)
      const hasDoc = documents.some((d: any) => d.location_id === loc.id || d.location === loc.name)
      const hasMaint = maintenance.some((m: any) => m.equipment?.location_id === loc.id)
      return !hasEq && !hasDoc && !hasMaint
    })

    if (locs.length > 0 || equipment.length > 0 || maintenance.length > 0) {
      const totalLocations = locs.length

      let compliantCount = locs.filter((l) => l.status === 'compliant').length
      let expiringCount = locs.filter((l) => l.status === 'expiring').length + maintenance.filter((m: any) => m.status === 'expiring').length + equipment.filter((e: any) => e.status === 'expiring').length
      
      let overdueOrDueTodayCount = locs.filter((l) => l.status === 'overdue' || l.status === 'due_today').length + maintenance.filter((m: any) => m.status === 'overdue' || m.status === 'due_today').length + equipment.filter((e: any) => e.status === 'overdue' || e.status === 'due_today').length
      
      let overdueOrMissing = overdueOrDueTodayCount + unassignedLocations.length
      overdueActionsCount = overdueOrDueTodayCount

      const totalItems = totalLocations + equipment.length + maintenance.length
      const compliantTotal = compliantCount + equipment.filter((e: any) => e.status === 'compliant').length + maintenance.filter((m: any) => m.status === 'compliant').length
      const compliantPercent = totalItems > 0 ? Math.round((compliantTotal / totalItems) * 100) : 0

      const urgentActions = [
        ...maintenance
          .filter((m: any) => m.status === 'overdue' || m.status === 'due_today' || m.status === 'expiring')
          .map((m: any) => ({
            id: m.id,
            locationId: m.equipment?.location_id || '',
            locationName: m.equipment?.locations?.name || '',
            requirement: m.title,
            vendorName: m.technician || 'External Service',
            dueDate: m.service_date || m.due_date || '',
            status: m.status as ComplianceStatus,
          })),
        ...equipment
          .filter((e: any) => e.status === 'overdue' || e.status === 'due_today' || e.status === 'expiring')
          .map((e: any) => ({
            id: e.id,
            locationId: e.location_id || '',
            locationName: e.locations?.name || '',
            requirement: e.name,
            vendorName: e.vendor || 'Technical Service',
            dueDate: e.created_at ? e.created_at.split('T')[0] : '',
            status: e.status as ComplianceStatus,
          })),
      ]

      dashboardData = {
        organization: { id: '', name: '' },
        user: { id: '', name: '', role: '', initials: '' },
        kpis: {
          totalLocations,
          compliantPercent,
          expiringSoon: expiringCount,
          overdueOrMissing: overdueOrMissing,
        },
        urgentActions: urgentActions,
      }
    }
  } catch (err) {
    console.warn('Supabase fetch failed on dashboard:', err)
  }

  // Detect unassigned locations if not already populated
  if (unassignedLocations.length === 0 && locs.length > 0) {
    unassignedLocations = locs.filter((loc: any) => {
      const hasEq = equipment.some((e: any) => e.location_id === loc.id)
      const hasDoc = documents.some((d: any) => d.location_id === loc.id || d.location === loc.name)
      const hasMaint = maintenance.some((m: any) => m.equipment?.location_id === loc.id)
      return !hasEq && !hasDoc && !hasMaint
    })
  }

  const { kpis, urgentActions } = dashboardData

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">{t.dashboard.title}</h1>
          <p className="mt-1 text-sm text-muted">
            {t.dashboard.description}
          </p>
        </div>
                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <SendEmailAlertButton lang={lang} />
          <ReportActions lang={lang} />
        </div>

      </div>

      {/* Prominent Alerts for Overdue Inspections & Unassigned Locations */}
      {(overdueActionsCount > 0 || unassignedLocations.length > 0) && (
        <div className="flex flex-col gap-4">
          {overdueActionsCount > 0 && (
            <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-900 shadow-sm">
              <svg className="h-5 w-5 text-red-600 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <div>
                <h3 className="font-semibold text-red-900">{t.dashboard.alerts.overdueTitle}</h3>
                <p className="text-sm text-red-700 mt-0.5">
                  {t.dashboard.alerts.overdueMessage.replace('{count}', String(overdueActionsCount))}
                </p>
              </div>
            </div>
          )}

          {unassignedLocations.length > 0 && (
            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-amber-900 shadow-sm">
              <svg className="h-5 w-5 text-amber-600 mt-0.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <div>
                <h3 className="font-semibold text-amber-900">{t.dashboard.alerts.unassignedTitle}</h3>
                <p className="text-sm text-amber-700 mt-0.5">
                  {t.dashboard.alerts.unassignedMessage.replace('{locations}', unassignedLocations.map((l: any) => l.name).join(', '))}
                </p>
              </div>
            </div>
          )}
        </div>
      )}

      <KpiCards kpis={kpis} lang={lang} />
      <UrgentActionsTable actions={urgentActions} lang={lang} />

      {/* Print-Ready Compliance Report Table */}
      <div className="hidden print:block space-y-6 mt-8">
        <div className="border-b border-black pb-4">
          <h2 className="text-2xl font-bold text-black">{t.dashboard.report.title}</h2>
          <p className="text-sm text-black mt-1">{t.dashboard.report.subtitle}</p>
          <p className="text-xs text-black mt-0.5">{t.dashboard.report.datePrefix}: {new Date().toLocaleDateString(lang === 'pl' ? 'pl-PL' : 'en-US')}</p>
        </div>

        <table className="w-full border-collapse border border-black text-xs">
          <thead>
            <tr className="bg-gray-100 text-black">
              <th className="border border-black p-2 text-left">{t.dashboard.report.location}</th>
              <th className="border border-black p-2 text-left">{t.dashboard.report.equipment}</th>
              <th className="border border-black p-2 text-left">{t.dashboard.report.inspection}</th>
              <th className="border border-black p-2 text-left">{t.dashboard.report.dueDate}</th>
              <th className="border border-black p-2 text-left">{t.dashboard.report.status}</th>
            </tr>
          </thead>
          <tbody>
            {locs.length > 0 ? (
              locs.map((loc: any) => {
                const locEquip = equipment.filter((e: any) => e.location_id === loc.id)
                if (locEquip.length === 0) {
                  return (
                    <tr key={loc.id}>
                      <td className="border border-black p-2 font-medium">{loc.name}</td>
                      <td className="border border-black p-2 text-red-700 font-bold" colSpan={4}>
                        {t.dashboard.report.noEquipment}
                      </td>
                    </tr>
                  )
                }
                return locEquip.map((eq: any) => {
                  const eqMaint = maintenance.filter((m: any) => m.equipment_id === eq.id)
                  if (eqMaint.length === 0) {
                    return (
                      <tr key={eq.id}>
                        <td className="border border-black p-2 font-medium">{loc.name}</td>
                        <td className="border border-black p-2">{eq.name}</td>
                        <td className="border border-black p-2 text-gray-600">{t.dashboard.report.noInspections}</td>
                        <td className="border border-black p-2">-</td>
                        <td className="border border-black p-2 font-semibold">
                          <StatusBadge status="compliant" lang={lang} />
                        </td>
                      </tr>
                    )
                  }
                  return eqMaint.map((m: any) => (
                    <tr key={m.id}>
                      <td className="border border-black p-2 font-medium">{loc.name}</td>
                      <td className="border border-black p-2">{eq.name}</td>
                      <td className="border border-black p-2">{m.title}</td>
                      <td className="border border-black p-2">{m.service_date || m.due_date || 'None'}</td>
                      <td className="border border-black p-2 font-semibold uppercase">
                        <StatusBadge status={m.status} lang={lang} />
                      </td>
                    </tr>
                  ))
                })
              })
            ) : (
              <tr>
                <td colSpan={5} className="border border-black p-4 text-center">{t.dashboard.report.noData}</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
