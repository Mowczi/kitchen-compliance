import { createClient } from '@/lib/supabase/server'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { ConfirmDeleteButton } from '@/components/ConfirmDeleteButton'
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

async function updateMaintenanceRecord(formData: FormData) {
  'use server'

  const id = formData.get('id') as string
  const equipment_id = formData.get('equipment_id') as string
  const title = formData.get('title') as string
  const service_date = formData.get('service_date') as string
  const technician = formData.get('technician') as string
  const notes = formData.get('notes') as string
  const status = (formData.get('status') as ComplianceStatus) || 'compliant'
  const filterEquipment = formData.get('filter_equipment') as string

  if (!id || !equipment_id || !title) return

  const supabase = await createClient()
  const { error } = await supabase
    .from('maintenance_records')
    .update({
      equipment_id,
      title,
      service_date: service_date || null,
      technician,
      notes,
      status,
    })
    .eq('id', id)

  if (error) {
    const eqParam = filterEquipment ? `&equipment=${filterEquipment}` : ''
    redirect(`/maintenance?edit=${id}${eqParam}&error=${encodeURIComponent(error.message)}`)
  }

  revalidatePath('/maintenance')
  redirect(filterEquipment ? `/maintenance?equipment=${filterEquipment}` : '/maintenance')
}

async function deleteMaintenanceRecord(formData: FormData) {
  'use server'

  const id = formData.get('id') as string
  const filterEquipment = formData.get('equipment') as string

  if (!id) return

  const supabase = await createClient()
  const { error } = await supabase
    .from('maintenance_records')
    .delete()
    .eq('id', id)

  if (error) {
    const eqParam = filterEquipment ? `&equipment=${filterEquipment}` : ''
    redirect(`/maintenance?error=${encodeURIComponent(error.message)}${eqParam}`)
  }

  revalidatePath('/maintenance')
  redirect(filterEquipment ? `/maintenance?equipment=${filterEquipment}` : '/maintenance')
}

export default async function MaintenancePage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  await connection()
  const resolvedSearchParams = await searchParams
  const showAdd = resolvedSearchParams.add === 'true'
  const editId = typeof resolvedSearchParams.edit === 'string' ? resolvedSearchParams.edit : null
  const filterEquipmentId = typeof resolvedSearchParams.equipment === 'string' ? resolvedSearchParams.equipment : undefined
  const filterLocationId = typeof resolvedSearchParams.location === 'string' ? resolvedSearchParams.location : undefined
  const actionError = typeof resolvedSearchParams.error === 'string' ? resolvedSearchParams.error : null

  const cookieStore = await cookies()
  const lang = cookieStore.get('lang')?.value === 'pl' ? 'pl' : 'en'

  const t = lang === 'pl' ? {
    errorSupabase: 'Błąd Supabase:',
    title: 'Harmonogram i historia przeglądów',
    subtitleFilter: (name: string) => `Rejestr przeglądów dla sprzętu: ${name}`,
    subtitleDefault: 'Nadchodzące i zaległe harmonogramy serwisowe, czyszczenie okapów oraz inspekcje przeciwpożarowe według lokalizacji i zasobu.',
    showAll: '← Pokaż wszystkie rekordy przeglądów',
    sourceDb: 'Baza danych Supabase',
    closeForm: 'Zamknij formularz',
    addMaintBtn: '+ Dodaj rekord przeglądu',
    addMaintHeading: 'Dodaj nowy rekord przeglądu',
    editMaintHeading: 'Edytuj rekord przeglądu',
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
    updateBtn: 'Zaktualizuj rekord przeglądu',
    cancelEdit: 'Anuluj',
    thTitle: 'Zakres przeglądu / Tytuł',
    thEquipment: 'Sprzęt',
    thLocation: 'Lokalizacja',
    thDate: 'Data przeglądu',
    thVendorTech: 'Dostawca / Technik',
    thStatus: 'Status zgodności',
    thActions: 'Akcje',
    editAction: 'Edytuj',
    unknownEquipment: 'Nieznany sprzęt',
    unknownLocation: 'Nieznana lokalizacja',
    noDate: 'Brak daty',
    noData: 'Brak danych',
    emptyMessage: 'Nie znaleziono rekordów przeglądów. Użyj przycisku „+ Dodaj rekord przeglądu” powyżej.',
  } : {
    errorSupabase: 'Supabase Error:',
    title: 'Maintenance Schedule & History',
    subtitleFilter: (name: string) => `Maintenance records for equipment: ${name}`,
    subtitleDefault: 'Upcoming and overdue service schedules, hood cleaning, and fire safety inspections by location and asset.',
    showAll: '← Show all maintenance records',
    sourceDb: 'Supabase Database',
    closeForm: 'Close form',
    addMaintBtn: '+ Add Maintenance Record',
    addMaintHeading: 'Add New Maintenance Record',
    editMaintHeading: 'Edit Maintenance Record',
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
    updateBtn: 'Update Maintenance Record',
    cancelEdit: 'Cancel',
    thTitle: 'Maintenance Scope / Title',
    thEquipment: 'Equipment',
    thLocation: 'Location',
    thDate: 'Service Date',
    thVendorTech: 'Vendor / Technician',
    thStatus: 'Compliance Status',
    thActions: 'Actions',
    editAction: 'Edit',
    unknownEquipment: 'Unknown equipment',
    unknownLocation: 'Unknown location',
    noDate: 'No date',
    noData: 'No data',
    emptyMessage: 'No maintenance records found. Use the "+ Add Maintenance Record" button above.',
  }

  let maintenanceList: MaintenanceRecord[] = []
  let equipmentList: { id: string; name: string; location_id?: string; locations?: { name: string } | null }[] = []
  let fetchErrorMsg: string | null = null

  try {
    const supabase = await createClient()

    // Fetch maintenance records with equipment and location join
    const { data: maintData, error: maintError } = await supabase
      .from('maintenance_records')
      .select('*, equipment(name, location_id, locations(name))')
      .order('service_date', { ascending: false })

    if (maintError) {
      fetchErrorMsg = maintError.message
    } else if (maintData) {
      maintenanceList = (maintData as MaintenanceRecord[]).map((m) => ({
        ...m,
        status: calculateComplianceStatus(m.service_date || m.due_date),
      }))
    }

    // Fetch equipment for form and filters
    const { data: eqData, error: eqError } = await supabase
      .from('equipment')
      .select('id, name, location_id, locations(name)')
      .order('name', { ascending: true })

    if (!eqError && eqData) {
      equipmentList = eqData as any
    }
  } catch (err: any) {
    fetchErrorMsg = err?.message || String(err)
    console.warn('Supabase fetch failed for maintenance/equipment:', err)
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
  const editingMaintenance = editId ? maintenanceList.find((m) => m.id === editId) : null

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {(actionError || fetchErrorMsg) && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 shadow-sm">
          <p className="font-semibold">{t.errorSupabase}</p>
          <p>{actionError || fetchErrorMsg}</p>
        </div>
      )}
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
            {t.sourceDb}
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

      {editId && editingMaintenance && (
        <section className="rounded-xl border border-line bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium text-ink">{t.editMaintHeading}</h2>
            <a
              href={filterEquipmentId ? `/maintenance?equipment=${filterEquipmentId}` : '/maintenance'}
              className="text-xs font-medium text-muted hover:text-ink transition-colors"
            >
              {t.closeForm}
            </a>
          </div>
          <form action={updateMaintenanceRecord} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <input type="hidden" name="id" value={editingMaintenance.id} />
            {filterEquipmentId && <input type="hidden" name="filter_equipment" value={filterEquipmentId} />}
            <div>
              <label className="block text-xs font-medium text-muted mb-1">{t.equipmentLabel}</label>
              <select
                name="equipment_id"
                required
                defaultValue={editingMaintenance.equipment_id}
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
                defaultValue={editingMaintenance.title}
                placeholder={t.maintTitlePlaceholder}
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1">{t.serviceDateLabel}</label>
              <input
                type="date"
                name="service_date"
                defaultValue={editingMaintenance.service_date || ''}
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1">{t.technicianLabel}</label>
              <input
                type="text"
                name="technician"
                defaultValue={editingMaintenance.technician || ''}
                placeholder={t.technicianPlaceholder}
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1">{t.statusLabel}</label>
              <select
                name="status"
                defaultValue={editingMaintenance.status || 'compliant'}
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
                defaultValue={editingMaintenance.notes || ''}
                placeholder={t.notesPlaceholder}
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div className="flex items-end gap-3">
              <a
                href={filterEquipmentId ? `/maintenance?equipment=${filterEquipmentId}` : '/maintenance'}
                className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-muted hover:bg-canvas transition-colors"
              >
                {t.cancelEdit}
              </a>
              <button
                type="submit"
                className="rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-accent/90 transition-colors"
              >
                {t.updateBtn}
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
                <th className="px-6 py-3 text-right">{t.thActions}</th>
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
                      <StatusBadge status={item.status} lang={lang} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <a
                          href={`/maintenance?edit=${item.id}${filterEquipmentId ? `&equipment=${filterEquipmentId}` : ''}`}
                          className="text-xs font-medium text-ink hover:underline"
                        >
                          {t.editAction}
                        </a>
                        <form action={deleteMaintenanceRecord} id={`delete-maint-${item.id}`} className="inline">
                          <input type="hidden" name="id" value={item.id} />
                          {filterEquipmentId && <input type="hidden" name="equipment" value={filterEquipmentId} />}
                          <ConfirmDeleteButton lang={lang} formId={`delete-maint-${item.id}`} />
                        </form>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {filteredMaintenance.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-6 py-12 text-center text-muted">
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
