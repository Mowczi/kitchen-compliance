import { createClient } from '@/lib/supabase/server'
import { StatusBadge } from '@/components/dashboard/status-badge'
import type { ComplianceStatus } from '@/lib/types'
import { revalidatePath } from 'next/cache'
import { calculateComplianceStatus } from '@/lib/format'
import { connection } from 'next/server'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'

export type MaintenanceRecord = {
  id: string
  equipment_id: string
  title: string
  status: ComplianceStatus
  service_date?: string
  due_date?: string
  technician?: string
  notes?: string
  created_at?: string
  equipment?: {
    name: string
    location_id?: string
    locations?: {
      name: string
    } | null
  } | null
}

const fallbackEquipment = [
  { id: 'eq_1', name: 'Main Kitchen Hood (Ventilation)', location_id: 'loc_waw_centrum', locations: { name: 'Warsaw Center' } },
  { id: 'eq_2', name: 'Grease Trap 500L', location_id: 'loc_krk_kazimierz', locations: { name: 'Krakow Kazimierz' } },
  { id: 'eq_3', name: 'Refrigeration Unit (Freezer Room)', location_id: 'loc_wro_rynek', locations: { name: 'Wroclaw Market Square' } },
  { id: 'eq_4', name: 'Gas Pipeline & Shut-off Valves', location_id: 'loc_poz_rynek', locations: { name: 'Poznan Old Market' } },
  { id: 'eq_5', name: 'Hood Fire Suppression System (Ansul)', location_id: 'loc_ldz_manufaktura', locations: { name: 'Lodz Manufaktura' } },
]

const fallbackMaintenance: MaintenanceRecord[] = [
  {
    id: 'maint_1',
    equipment_id: 'eq_1',
    title: 'Periodic hood & exhaust system cleaning',
    status: calculateComplianceStatus('2026-11-15'),
    service_date: '2026-11-15',
    technician: 'Vent-Service (John Smith)',
    notes: 'Urgent cleaning required due to heavy grease buildup.',
    equipment: {
      name: 'Main Kitchen Hood (Ventilation)',
      location_id: 'loc_waw_centrum',
      locations: { name: 'Warsaw Center' }
    }
  },
  {
    id: 'maint_2',
    equipment_id: 'eq_2',
    title: 'Grease trap service & evacuation',
    status: calculateComplianceStatus('2026-12-01'),
    service_date: '2026-12-01',
    technician: 'EcoFat Krakow',
    notes: 'Grease waste disposal deadline exceeded.',
    equipment: {
      name: 'Grease Trap 500L',
      location_id: 'loc_krk_kazimierz',
      locations: { name: 'Krakow Kazimierz' }
    }
  },
  {
    id: 'maint_3',
    equipment_id: 'eq_3',
    title: 'Refrigeration unit technical inspection',
    status: calculateComplianceStatus('2027-01-10'),
    service_date: '2027-01-10',
    technician: 'Frigo-Tech Service',
    notes: 'Freon system leak check.',
    equipment: {
      name: 'Refrigeration Unit (Freezer Room)',
      location_id: 'loc_wro_rynek',
      locations: { name: 'Wroclaw Market Square' }
    }
  },
  {
    id: 'maint_4',
    equipment_id: 'eq_4',
    title: 'Gas pipeline pressure test',
    status: calculateComplianceStatus('2026-09-20'),
    service_date: '2026-09-20',
    technician: 'Gaz-Tech Peter Novak',
    notes: 'Positive result, valves operational.',
    equipment: {
      name: 'Gas Pipeline & Shut-off Valves',
      location_id: 'loc_poz_rynek',
      locations: { name: 'Poznan Old Market' }
    }
  },
  {
    id: 'maint_5',
    equipment_id: 'eq_5',
    title: 'Ansul fire suppression system inspection',
    status: calculateComplianceStatus('2026-10-05'),
    service_date: '2026-10-05',
    technician: 'FireGuard Poland',
    notes: 'Nozzles and gas cylinders intact.',
    equipment: {
      name: 'Hood Fire Suppression System (Ansul)',
      location_id: 'loc_ldz_manufaktura',
      locations: { name: 'Lodz Manufaktura' }
    }
  },
]

async function addMaintenanceRecord(formData: FormData) {
  'use server'

  const equipment_id = formData.get('equipment_id') as string
  const title = formData.get('title') as string
  const service_date = formData.get('service_date') as string
  const technician = formData.get('technician') as string
  const notes = formData.get('notes') as string
  const status = (formData.get('status') as ComplianceStatus) || 'compliant'

  if (!equipment_id || !title) return

  const supabase = await createClient()
  const { error } = await supabase.from('maintenance_records').insert({
    equipment_id,
    title,
    service_date: service_date || new Date().toISOString().split('T')[0],
    technician,
    notes,
    status,
  })

  if (error) {
    const eqParam = equipment_id ? `&equipment=${equipment_id}` : ''
    redirect(`/maintenance?add=true${eqParam}&error=${encodeURIComponent(error.message)}`)
  }

  revalidatePath('/maintenance')
  redirect(equipment_id ? `/maintenance?equipment=${equipment_id}` : '/maintenance')
}

export default async function MaintenancePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  await connection()
  const resolvedSearchParams = await searchParams
  const showAdd = resolvedSearchParams.add === 'true'
  const filterEquipmentId = typeof resolvedSearchParams.equipment === 'string' ? resolvedSearchParams.equipment : undefined
  const filterLocationId = typeof resolvedSearchParams.location === 'string' ? resolvedSearchParams.location : undefined
  const actionError = typeof resolvedSearchParams.error === 'string' ? resolvedSearchParams.error : null

  const cookieStore = await cookies()
  const lang = cookieStore.get('lang')?.value === 'pl' ? 'pl' : 'en'

  const t = lang === 'pl' ? {
    title: 'Harmonogram i historia przeglądów',
    subtitleFilter: (name: string) => `Rejestr przeglądów dla sprzętu: ${name}`,
    subtitleDefault: 'Nadchodzące i zaległe harmonogramy serwisowe, czyszczenie okapów oraz inspekcje przeciwpożarowe według lokalizacji i zasobu.',
    showAll: '← Pokaż wszystkie rekordy przeglądów',
    sourceDb: 'Źródło: Baza danych Supabase',
    sourceDemo: 'Źródło: Dane demo (połącz z bazą danych)',
    closeForm: 'Zamknij formularz',
    addMaintBtn: '+ Dodaj rekord przeglądu',
    addMaintHeading: 'Dodaj nowy rekord przeglądu',
    equipmentLabel: 'Sprzęt *',
    selectEquipment: 'Wybierz sprzęt...',
    noLocation: 'Brak lokalizacji',
    maintTitleLabel: 'Zakres przeglądu / Tytuł *',
    maintTitlePlaceholder: 'np. Okresowy serwis okapu i filtrów',
    serviceDateLabel: 'Data przeglądu',
    technicianLabel: 'Dostawca / Technik',
    technicianPlaceholder: 'np. Vent-Service Sp. z o.o.',
    statusLabel: 'Status zgodności',
    statusCompliant: 'Zgodny',
    statusExpiring: 'Wygasający',
    statusOverdue: 'Przeterminowany',
    notesLabel: 'Notatki / Zalecenia',
    notesPlaceholder: 'np. Wymieniono filtry tłuszczowe, stan dobry',
    submitBtn: 'Zapisz rekord przeglądu w bazie Supabase',
    thTitle: 'Zakres przeglądu / Tytuł',
    thEquipment: 'Sprzęt',
    thLocation: 'Lokalizacja',
    thDate: 'Data przeglądu',
    thVendorTech: 'Dostawca / Technik',
    thStatus: 'Status zgodności',
    unknownEquipment: 'Nieznany sprzęt',
    unknownLocation: 'Nieznana lokalizacja',
    noDate: 'Brak daty',
    noData: 'Brak danych',
    emptyMessage: 'Nie znaleziono rekordów przeglądów. Użyj przycisku „+ Dodaj rekord przeglądu” powyżej.',
  } : {
    title: 'Maintenance Schedule & History',
    subtitleFilter: (name: string) => `Maintenance records for equipment: ${name}`,
    subtitleDefault: 'Upcoming and overdue service schedules, hood cleaning, and fire safety inspections by location and asset.',
    showAll: '← Show all maintenance records',
    sourceDb: 'Source: Supabase Database',
    sourceDemo: 'Source: Demo data (connect to database)',
    closeForm: 'Close form',
    addMaintBtn: '+ Add Maintenance Record',
    addMaintHeading: 'Add New Maintenance Record',
    equipmentLabel: 'Equipment *',
    selectEquipment: 'Select equipment...',
    noLocation: 'No location',
    maintTitleLabel: 'Maintenance Scope / Title *',
    maintTitlePlaceholder: 'e.g. Periodic hood and filter service',
    serviceDateLabel: 'Service Date',
    technicianLabel: 'Vendor / Technician',
    technicianPlaceholder: 'e.g. Vent-Service Ltd.',
    statusLabel: 'Compliance Status',
    statusCompliant: 'Compliant',
    statusExpiring: 'Expiring',
    statusOverdue: 'Overdue',
    notesLabel: 'Notes / Recommendations',
    notesPlaceholder: 'e.g. Grease filters replaced, condition good',
    submitBtn: 'Save Maintenance Record to Supabase',
    thTitle: 'Maintenance Scope / Title',
    thEquipment: 'Equipment',
    thLocation: 'Location',
    thDate: 'Service Date',
    thVendorTech: 'Vendor / Technician',
    thStatus: 'Compliance Status',
    unknownEquipment: 'Unknown equipment',
    unknownLocation: 'Unknown location',
    noDate: 'No date',
    noData: 'No data',
    emptyMessage: 'No maintenance records found. Use the "+ Add Maintenance Record" button above.',
  }

  let maintenanceList: MaintenanceRecord[] = fallbackMaintenance
  let equipmentList = fallbackEquipment
  let isFromDatabase = false

  try {
    const supabase = await createClient()

    // Fetch maintenance records with equipment and location join
    const { data: maintData, error: maintError } = await supabase
      .from('maintenance_records')
      .select('*, equipment(name, location_id, locations(name))')
      .order('service_date', { ascending: false })

    if (!maintError && maintData && maintData.length > 0) {
      maintenanceList = (maintData as MaintenanceRecord[]).map((m) => ({
        ...m,
        status: calculateComplianceStatus(m.service_date || m.due_date),
      }))
      isFromDatabase = true
    }

    // Fetch equipment for form and filters
    const { data: eqData, error: eqError } = await supabase
      .from('equipment')
      .select('id, name, location_id, locations(name)')
      .order('name', { ascending: true })

    if (!eqError && eqData && eqData.length > 0) {
      equipmentList = eqData as any
    }
  } catch (err) {
    console.warn('Supabase fetch failed for maintenance/equipment, falling back to demo data:', err)
  }

  // Filter if equipment or location query param is present
  const filteredMaintenance = maintenanceList.filter((m) => {
    if (filterEquipmentId && m.equipment_id !== filterEquipmentId) return false
    if (filterLocationId) {
      const eqLocId = m.equipment?.location_id || equipmentList.find((e) => e.id === m.equipment_id)?.location_id
      if (eqLocId !== filterLocationId) return false
    }
    return true
  })

  const filteredEquipmentName = equipmentList.find((e) => e.id === filterEquipmentId)?.name

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">{t.title}</h1>
          <p className="mt-1 text-sm text-muted">
            {filteredEquipmentName
              ? t.subtitleFilter(filteredEquipmentName)
              : t.subtitleDefault}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {(filterEquipmentId || filterLocationId) && (
            <a
              href="/maintenance"
              className="inline-flex items-center rounded-md bg-canvas px-3 py-1.5 text-xs font-medium text-ink border border-line shadow-sm hover:bg-card transition-colors"
            >
              {t.showAll}
            </a>
          )}
          <span className="inline-flex items-center rounded-md bg-card px-3 py-1.5 text-xs font-medium text-muted border border-line shadow-sm">
            {isFromDatabase ? t.sourceDb : t.sourceDemo}
          </span>
          <a
            href={showAdd ? (filterEquipmentId ? `/maintenance?equipment=${filterEquipmentId}` : '/maintenance') : (filterEquipmentId ? `/maintenance?equipment=${filterEquipmentId}&add=true` : '/maintenance?add=true')}
            className="inline-flex items-center justify-center rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-accent/90 transition-colors"
          >
            {showAdd ? t.closeForm : t.addMaintBtn}
          </a>
        </div>
      </div>

      {showAdd && (
        <section className="rounded-xl border border-line bg-card p-6 shadow-sm">
          <h2 className="text-lg font-medium text-ink mb-4">{t.addMaintHeading}</h2>
          <form action={addMaintenanceRecord} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-muted mb-1">{t.equipmentLabel}</label>
              <select
                name="equipment_id"
                required
                defaultValue={filterEquipmentId || ''}
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              >
                <option value="" disabled>{t.selectEquipment}</option>
                {equipmentList.map((eq) => {
                  const locName = eq.locations?.name || t.noLocation
                  return (
                    <option key={eq.id} value={eq.id}>
                      {eq.name} ({locName})
                    </option>
                  )
                })}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1">{t.maintTitleLabel}</label>
              <input
                type="text"
                name="title"
                required
                placeholder={t.maintTitlePlaceholder}
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1">{t.serviceDateLabel}</label>
              <input
                type="date"
                name="service_date"
                defaultValue={new Date().toISOString().split('T')[0]}
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1">{t.technicianLabel}</label>
              <input
                type="text"
                name="technician"
                placeholder={t.technicianPlaceholder}
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1">{t.statusLabel}</label>
              <select
                name="status"
                defaultValue="compliant"
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              >
                <option value="compliant">{t.statusCompliant}</option>
                <option value="expiring">{t.statusExpiring}</option>
                <option value="overdue">{t.statusOverdue}</option>
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-muted mb-1">{t.notesLabel}</label>
              <input
                type="text"
                name="notes"
                placeholder={t.notesPlaceholder}
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-accent/90 transition-colors"
              >
                {t.submitBtn}
              </button>
            </div>
          </form>
        </section>
      )}

      <div className="overflow-hidden rounded-xl border border-line bg-card shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-line bg-canvas/50 text-xs font-medium text-muted uppercase tracking-wider">
                <th className="px-6 py-3">{t.thTitle}</th>
                <th className="px-6 py-3">{t.thEquipment}</th>
                <th className="px-6 py-3">{t.thLocation}</th>
                <th className="px-6 py-3">{t.thDate}</th>
                <th className="px-6 py-3">{t.thVendorTech}</th>
                <th className="px-6 py-3">{t.thStatus}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-sm">
              {filteredMaintenance.map((item) => {
                const eqName = item.equipment?.name || equipmentList.find((e) => e.id === item.equipment_id)?.name || t.unknownEquipment
                const locName = item.equipment?.locations?.name || equipmentList.find((e) => e.id === item.equipment_id)?.locations?.name || t.unknownLocation
                return (
                  <tr key={item.id} className="hover:bg-canvas/40 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-medium text-ink">{item.title}</div>
                      {item.notes && <div className="text-xs text-muted mt-0.5">{item.notes}</div>}
                    </td>
                    <td className="px-6 py-4">
                      <a href={`/equipment?location=${item.equipment?.location_id || ''}`} className="text-ink hover:text-accent transition-colors font-medium">
                        {eqName}
                      </a>
                    </td>
                    <td className="px-6 py-4 text-muted">{locName}</td>
                    <td className="px-6 py-4 text-muted whitespace-nowrap">{item.service_date || t.noDate}</td>
                    <td className="px-6 py-4 text-muted">{item.technician || t.noData}</td>
                    <td className="px-6 py-4">
                      <StatusBadge status={item.status} />
                    </td>
                  </tr>
                )
              })}
              {filteredMaintenance.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-6 py-12 text-center text-muted">
                    {t.emptyMessage}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
