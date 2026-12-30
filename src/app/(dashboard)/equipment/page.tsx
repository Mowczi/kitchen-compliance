import { createClient } from '@/lib/supabase/server'
import { StatusBadge } from '@/components/dashboard/status-badge'
import type { ComplianceStatus } from '@/lib/types'
import { revalidatePath } from 'next/cache'
import { connection } from 'next/server'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { translateCategory } from '@/lib/i18n'
import { ConfirmDeleteButton } from '@/components/ConfirmDeleteButton'


export type EquipmentRecord = {
  id: string
  name: string
  category?: string
  location_id?: string
  serial_number?: string
  vendor?: string
  status: ComplianceStatus
  created_at?: string
  locations?: {
    name: string
  } | null
}

async function addEquipment(formData: FormData) {
  'use server'

  const name = formData.get('name') as string
  const location_id = formData.get('location_id') as string
  const category = formData.get('category') as string || 'General'
  const serial_number = formData.get('serial_number') as string
  const vendor = formData.get('vendor') as string
  const status = (formData.get('status') as ComplianceStatus) || 'compliant'

  if (!name || !location_id) return

  const supabase = await createClient()
  const { error } = await supabase.from('equipment').insert({
    name,
    location_id,
    category,
    serial_number,
    vendor,
    status,
  })

  if (error) {
    const locParam = location_id ? `&location=${location_id}` : ''
    redirect(`/equipment?add=true${locParam}&error=${encodeURIComponent(error.message)}`)
  }

  revalidatePath('/equipment')
  redirect(location_id ? `/equipment?location=${location_id}` : '/equipment')
}

async function updateEquipment(formData: FormData) {
  'use server'

  const id = formData.get('id') as string
  const name = formData.get('name') as string
  const location_id = formData.get('location_id') as string
  const category = formData.get('category') as string || 'General'
  const serial_number = formData.get('serial_number') as string
  const vendor = formData.get('vendor') as string
  const status = (formData.get('status') as ComplianceStatus) || 'compliant'
  const filterLocation = formData.get('filter_location') as string

  if (!id || !name || !location_id) return

  const supabase = await createClient()
  const { error } = await supabase
    .from('equipment')
    .update({
      name,
      location_id,
      category,
      serial_number,
      vendor,
      status,
    })
    .eq('id', id)

  if (error) {
    const locParam = filterLocation ? `&location=${filterLocation}` : ''
    redirect(`/equipment?edit=${id}${locParam}&error=${encodeURIComponent(error.message)}`)
  }

  revalidatePath('/equipment')
  redirect(filterLocation ? `/equipment?location=${filterLocation}` : '/equipment')
}

async function deleteEquipment(formData: FormData) {
  'use server'

  const id = formData.get('id') as string
  const filterLocation = formData.get('location') as string

  if (!id) return

  const supabase = await createClient()
  const { error } = await supabase
    .from('equipment')
    .delete()
    .eq('id', id)

  if (error) {
    const locParam = filterLocation ? `&location=${filterLocation}` : ''
    redirect(`/equipment?error=${encodeURIComponent(error.message)}${locParam}`)
  }

  revalidatePath('/equipment')
  redirect(filterLocation ? `/equipment?location=${filterLocation}` : '/equipment')
}

export default async function EquipmentPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  await connection()
  const resolvedSearchParams = await searchParams
  const showAdd = resolvedSearchParams.add === 'true'
  const editId = typeof resolvedSearchParams.edit === 'string' ? resolvedSearchParams.edit : null
  const filterLocationId = typeof resolvedSearchParams.location === 'string' ? resolvedSearchParams.location : undefined
  const actionError = typeof resolvedSearchParams.error === 'string' ? resolvedSearchParams.error : null

  const cookieStore = await cookies()
  const lang = cookieStore.get('lang')?.value === 'pl' ? 'pl' : 'en'

  const t = lang === 'pl' ? {
    errorSupabase: 'Błąd Supabase:',
    title: 'Sprzęt i zasoby',
    subtitleFilter: (name: string) => `Filtrowanie dla lokalizacji: ${name}`,
    subtitleDefault: 'Okap kuchenne, pułapki tłuszczowe, instalacje gazowe, sprzęt przeciwpożarowy i powiązane zadania.',
    showAll: '← Pokaż cały sprzęt',
    sourceDb: 'Baza danych Supabase',
    closeForm: 'Zamknij formularz',
    addEquipmentBtn: '+ Dodaj sprzęt',
    addEquipmentHeading: 'Dodaj nowy sprzęt / zasób',
    editEquipmentHeading: 'Edytuj sprzęt / zasób',
    nameLabel: 'Nazwa sprzętu *',
    namePlaceholder: 'np. Okap wyciągowy linii kuchennej',
    locationLabel: 'Lokalizacja *',
    selectLocation: 'Wybierz lokalizację...',
    categoryLabel: 'Kategoria / Typ',
    categoryPlaceholder: 'np. Wentylacja, Chłodnictwo, Bezpieczeństwo pożarowe',
    serialLabel: 'Numer seryjny / Model',
    serialPlaceholder: 'np. SN-99823-XYZ',
    vendorLabel: 'Serwis / Dostawca',
    vendorPlaceholder: 'np. Vent-Service Sp. z o.o.',
    statusLabel: 'Status zgodności',
    statusCompliant: 'Zgodny',
    statusExpiring: 'Wygasający',
    statusOverdue: 'Przeterminowany',
    submitBtn: 'Zapisz sprzęt w bazie Supabase',
    updateBtn: 'Zaktualizuj sprzęt w bazie Supabase',
    cancelEdit: 'Anuluj',
    thName: 'Nazwa sprzętu',
    thLocation: 'Lokalizacja',
    thCategory: 'Kategoria',
    thSerialVendor: 'Numer seryjny / Dostawca',
    thStatus: 'Status zgodności',
    thActions: 'Akcje',
    unassignedLocation: 'Nieprzypisana lokalizacja',
    general: 'Ogólna',
    noSn: 'Brak S/N',
    noVendor: 'Brak dostawcy',
    editAction: 'Edytuj',
    maintenanceAction: 'Przeglądy →',
    emptyMessage: 'Nie znaleziono sprzętu dla tej lokalizacji lub bazy danych. Użyj przycisku „+ Dodaj sprzęt” powyżej.',
  } : {
    errorSupabase: 'Supabase Error:',
    title: 'Equipment & Assets',
    subtitleFilter: (name: string) => `Filtering for location: ${name}`,
    subtitleDefault: 'Kitchen hoods, grease traps, gas installations, fire safety equipment, and related tasks.',
    showAll: '← Show all equipment',
    sourceDb: 'Supabase Database',
    closeForm: 'Close form',
    addEquipmentBtn: '+ Add Equipment',
    addEquipmentHeading: 'Add New Equipment / Asset',
    editEquipmentHeading: 'Edit Equipment / Asset',
    nameLabel: 'Equipment Name *',
    namePlaceholder: 'e.g. Cooking line exhaust hood',
    locationLabel: 'Location *',
    selectLocation: 'Select location...',
    categoryLabel: 'Category / Type',
    categoryPlaceholder: 'e.g. Ventilation, Refrigeration, Fire Safety',
    serialLabel: 'Serial Number / Model',
    serialPlaceholder: 'e.g. SN-99823-XYZ',
    vendorLabel: 'Service / Vendor',
    vendorPlaceholder: 'e.g. Vent-Service Sp. z o.o.',
    statusLabel: 'Compliance Status',
    statusCompliant: 'Compliant',
    statusExpiring: 'Expiring',
    statusOverdue: 'Overdue',
    submitBtn: 'Save Equipment to Supabase',
    updateBtn: 'Update Equipment in Supabase',
    cancelEdit: 'Cancel',
    thName: 'Equipment Name',
    thLocation: 'Location',
    thCategory: 'Category',
    thSerialVendor: 'Serial Number / Vendor',
    thStatus: 'Compliance Status',
    thActions: 'Actions',
    unassignedLocation: 'Unassigned location',
    general: 'General',
    noSn: 'No S/N',
    noVendor: 'No vendor',
    editAction: 'Edit',
    maintenanceAction: 'Maintenance →',
    emptyMessage: 'No equipment found for this location or database. Use the "+ Add Equipment" button above.',
  }

  let equipmentList: EquipmentRecord[] = []
  let locationsList: { id: string; name: string }[] = []
  let fetchErrorMsg: string | null = null

  try {
    const supabase = await createClient()

    // Fetch equipment with location join
    const { data: eqData, error: eqError } = await supabase
      .from('equipment')
      .select('*, locations(name)')
      .order('created_at', { ascending: false })

    if (eqError) {
      fetchErrorMsg = eqError.message
    } else if (eqData) {
      equipmentList = eqData as EquipmentRecord[]
    }

    // Fetch locations for filter and form
    const { data: locData, error: locError } = await supabase
      .from('locations')
      .select('id, name')
      .order('name', { ascending: true })

    if (!locError && locData) {
      locationsList = locData
    }
  } catch (err: any) {
    fetchErrorMsg = err?.message || String(err)
    console.warn('Supabase fetch failed for equipment/locations:', err)
  }

  // Filter if location query param is present
  const filteredEquipment = filterLocationId
    ? equipmentList.filter((eq) => eq.location_id === filterLocationId)
    : equipmentList

  const filterLocationName = locationsList.find((l) => l.id === filterLocationId)?.name || null
  const editingEquipment = editId ? equipmentList.find((eq) => eq.id === editId) : null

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
            {filterLocationName
              ? t.subtitleFilter(filterLocationName)
              : t.subtitleDefault}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          {filterLocationId && (
            <a
              href="/equipment"
              className="inline-flex items-center rounded-md bg-canvas px-3 py-1.5 text-xs font-medium text-ink border border-line shadow-sm hover:bg-card transition-colors"
            >
              {t.showAll}
            </a>
          )}
          <span className="inline-flex items-center rounded-md bg-card px-3 py-1.5 text-xs font-medium text-muted border border-line shadow-sm">
            {t.sourceDb}
          </span>
          <a
            href={showAdd ? (filterLocationId ? `/equipment?location=${filterLocationId}` : '/equipment') : (filterLocationId ? `/equipment?location=${filterLocationId}&add=true` : '/equipment?add=true')}
            className="inline-flex items-center justify-center rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-accent/90 transition-colors"
          >
            {showAdd ? t.closeForm : t.addEquipmentBtn}
          </a>
        </div>
      </div>

      {showAdd && (
        <section className="rounded-xl border border-line bg-card p-6 shadow-sm">
          <h2 className="text-lg font-medium text-ink mb-4">{t.addEquipmentHeading}</h2>
          <form action={addEquipment} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-muted mb-1">{t.nameLabel}</label>
              <input
                type="text"
                name="name"
                required
                placeholder={t.namePlaceholder}
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1">{t.locationLabel}</label>
              <select
                name="location_id"
                required
                defaultValue={filterLocationId || ''}
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              >
                <option value="" disabled>{t.selectLocation}</option>
                {locationsList.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1">{t.categoryLabel}</label>
              <input
                type="text"
                name="category"
                defaultValue="Ventilation"
                placeholder={t.categoryPlaceholder}
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1">{t.serialLabel}</label>
              <input
                type="text"
                name="serial_number"
                placeholder={t.serialPlaceholder}
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1">{t.vendorLabel}</label>
              <input
                type="text"
                name="vendor"
                placeholder={t.vendorPlaceholder}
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
            <div className="sm:col-span-2 lg:col-span-3 flex justify-end">
              <button
                type="submit"
                className="rounded-lg bg-accent px-6 py-2 text-sm font-medium text-white shadow-sm hover:bg-accent/90 transition-colors"
              >
                {t.submitBtn}
              </button>
            </div>
          </form>
        </section>
      )}

      {editId && editingEquipment && (
        <section className="rounded-xl border border-line bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-medium text-ink">{t.editEquipmentHeading}</h2>
            <a
              href={filterLocationId ? `/equipment?location=${filterLocationId}` : '/equipment'}
              className="text-xs font-medium text-muted hover:text-ink transition-colors"
            >
              {t.closeForm}
            </a>
          </div>
          <form action={updateEquipment} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <input type="hidden" name="id" value={editingEquipment.id} />
            {filterLocationId && <input type="hidden" name="filter_location" value={filterLocationId} />}
            <div>
              <label className="block text-xs font-medium text-muted mb-1">{t.nameLabel}</label>
              <input
                type="text"
                name="name"
                required
                defaultValue={editingEquipment.name}
                placeholder={t.namePlaceholder}
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1">{t.locationLabel}</label>
              <select
                name="location_id"
                required
                defaultValue={editingEquipment.location_id || filterLocationId || ''}
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              >
                <option value="" disabled>{t.selectLocation}</option>
                {locationsList.map((loc) => (
                  <option key={loc.id} value={loc.id}>
                    {loc.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1">{t.categoryLabel}</label>
              <input
                type="text"
                name="category"
                defaultValue={editingEquipment.category || 'Ventilation'}
                placeholder={t.categoryPlaceholder}
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1">{t.serialLabel}</label>
              <input
                type="text"
                name="serial_number"
                defaultValue={editingEquipment.serial_number || ''}
                placeholder={t.serialPlaceholder}
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1">{t.vendorLabel}</label>
              <input
                type="text"
                name="vendor"
                defaultValue={editingEquipment.vendor || ''}
                placeholder={t.vendorPlaceholder}
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1">{t.statusLabel}</label>
              <select
                name="status"
                defaultValue={editingEquipment.status || 'compliant'}
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              >
                <option value="compliant">{t.statusCompliant}</option>
                <option value="expiring">{t.statusExpiring}</option>
                <option value="overdue">{t.statusOverdue}</option>
              </select>
            </div>
            <div className="sm:col-span-2 lg:col-span-3 flex justify-end gap-3">
              <a
                href={filterLocationId ? `/equipment?location=${filterLocationId}` : '/equipment'}
                className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-muted hover:bg-canvas transition-colors"
              >
                {t.cancelEdit}
              </a>
              <button
                type="submit"
                className="rounded-lg bg-accent px-6 py-2 text-sm font-medium text-white shadow-sm hover:bg-accent/90 transition-colors"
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
                <th className="px-6 py-3">{t.thName}</th>
                <th className="px-6 py-3">{t.thLocation}</th>
                <th className="px-6 py-3">{t.thCategory}</th>
                <th className="px-6 py-3">{t.thSerialVendor}</th>
                <th className="px-6 py-3">{t.thStatus}</th>
                <th className="px-6 py-3 text-right">{t.thActions}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-sm">
              {filteredEquipment.map((eq) => {
                const locName = eq.locations?.name || locationsList.find((l) => l.id === eq.location_id)?.name || t.unassignedLocation
                return (
                  <tr key={eq.id} className="hover:bg-canvas/40 transition-colors">
                    <td className="px-6 py-4 font-medium text-ink">
                      {eq.name}
                    </td>
                    <td className="px-6 py-4 text-muted">
                      <a href={`/equipment?location=${eq.location_id}`} className="hover:text-accent transition-colors">
                        {locName}
                      </a>
                    </td>
                    <td className="px-6 py-4 text-muted">{eq.category ? translateCategory(eq.category, lang) : t.general}</td>
                    <td className="px-6 py-4 text-muted">
                      <div>{eq.serial_number || t.noSn}</div>
                      <div className="text-xs text-muted/70">{eq.vendor || t.noVendor}</div>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={eq.status} lang={lang} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-3">
                        <a
                          href={`/maintenance?equipment=${eq.id}`}
                          className="text-xs font-medium text-accent hover:underline"
                        >
                          {t.maintenanceAction}
                        </a>
                        <a
                          href={`/equipment?edit=${eq.id}${filterLocationId ? `&location=${filterLocationId}` : ''}`}
                          className="text-xs font-medium text-ink hover:underline"
                        >
                          {t.editAction}
                        </a>
                        <form action={deleteEquipment} id={`delete-eq-${eq.id}`} className="inline">
                          <input type="hidden" name="id" value={eq.id} />
                          {filterLocationId && <input type="hidden" name="location" value={filterLocationId} />}
                          <ConfirmDeleteButton lang={lang} formId={`delete-eq-${eq.id}`} />
                        </form>
                      </div>
                    </td>
                  </tr>
                )
              })}
              {filteredEquipment.length === 0 && (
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
