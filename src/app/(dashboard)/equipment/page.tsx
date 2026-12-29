import { createClient } from '@/lib/supabase/server'
import { StatusBadge } from '@/components/dashboard/status-badge'
import type { ComplianceStatus } from '@/lib/types'
import { revalidatePath } from 'next/cache'
import { connection } from 'next/server'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'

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

const fallbackLocations = [
  { id: 'loc_waw_centrum', name: 'Warsaw Center' },
  { id: 'loc_krk_kazimierz', name: 'Krakow Kazimierz' },
  { id: 'loc_wro_rynek', name: 'Wroclaw Market Square' },
  { id: 'loc_gdn_dlugi', name: 'Gdansk Long Market' },
  { id: 'loc_poz_rynek', name: 'Poznan Old Market' },
  { id: 'loc_ldz_manufaktura', name: 'Lodz Manufaktura' },
]

const fallbackEquipment: EquipmentRecord[] = [
  {
    id: 'eq_1',
    name: 'Main Kitchen Hood (Ventilation)',
    category: 'Ventilation',
    location_id: 'loc_waw_centrum',
    locations: { name: 'Warsaw Center' },
    status: 'overdue',
    serial_number: 'VENT-2024-01',
    vendor: 'Vent-Service Ltd.',
  },
  {
    id: 'eq_2',
    name: 'Grease Trap 500L',
    category: 'Sanitary / Drains',
    location_id: 'loc_krk_kazimierz',
    locations: { name: 'Krakow Kazimierz' },
    status: 'overdue',
    serial_number: 'FAT-992-KRK',
    vendor: 'EcoFat Krakow',
  },
  {
    id: 'eq_3',
    name: 'Refrigeration Unit (Freezer Room)',
    category: 'Refrigeration',
    location_id: 'loc_wro_rynek',
    locations: { name: 'Wroclaw Market Square' },
    status: 'expiring',
    serial_number: 'FRIGO-881-WRO',
    vendor: 'Frigo-Tech',
  },
  {
    id: 'eq_4',
    name: 'Gas Pipeline & Shut-off Valves',
    category: 'Gas & Fire Safety',
    location_id: 'loc_poz_rynek',
    locations: { name: 'Poznan Old Market' },
    status: 'compliant',
    serial_number: 'GAS-554-POZ',
    vendor: 'Gaz-Tech Service',
  },
  {
    id: 'eq_5',
    name: 'Hood Fire Suppression System (Ansul)',
    category: 'Fire Safety',
    location_id: 'loc_ldz_manufaktura',
    locations: { name: 'Lodz Manufaktura' },
    status: 'compliant',
    serial_number: 'FIRE-112-LDZ',
    vendor: 'FireGuard Poland',
  },
]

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

export default async function EquipmentPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  await connection()
  const resolvedSearchParams = await searchParams
  const showAdd = resolvedSearchParams.add === 'true'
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
    sourceDb: 'Źródło: Baza danych Supabase',
    sourceDemo: 'Źródło: Dane demo (połącz z bazą danych)',
    closeForm: 'Zamknij formularz',
    addEquipmentBtn: '+ Dodaj sprzęt',
    addEquipmentHeading: 'Dodaj nowy sprzęt / zasób',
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
    maintenanceAction: 'Przeglądy →',
    emptyMessage: 'Nie znaleziono sprzętu dla tej lokalizacji lub bazy danych. Użyj przycisku „+ Dodaj sprzęt” powyżej.',
  } : {
    errorSupabase: 'Supabase Error:',
    title: 'Equipment & Assets',
    subtitleFilter: (name: string) => `Filtering for location: ${name}`,
    subtitleDefault: 'Kitchen hoods, grease traps, gas installations, fire safety equipment, and related tasks.',
    showAll: '← Show all equipment',
    sourceDb: 'Source: Supabase Database',
    sourceDemo: 'Source: Demo data (connect to database)',
    closeForm: 'Close form',
    addEquipmentBtn: '+ Add Equipment',
    addEquipmentHeading: 'Add New Equipment / Asset',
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
    maintenanceAction: 'Maintenance →',
    emptyMessage: 'No equipment found for this location or database. Use the "+ Add Equipment" button above.',
  }

  let equipmentList: EquipmentRecord[] = fallbackEquipment
  let locationsList = fallbackLocations
  let isFromDatabase = false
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
    } else if (eqData && eqData.length > 0) {
      equipmentList = eqData as EquipmentRecord[]
      isFromDatabase = true
    }

    // Fetch locations for filter and form
    const { data: locData, error: locError } = await supabase
      .from('locations')
      .select('id, name')
      .order('name', { ascending: true })

    if (!locError && locData && locData.length > 0) {
      locationsList = locData
    }
  } catch (err: any) {
    fetchErrorMsg = err?.message || String(err)
    console.warn('Supabase fetch failed for equipment/locations, falling back to demo data:', err)
  }

  // Filter if location query param is present
  const filteredEquipment = filterLocationId
    ? equipmentList.filter((eq) => eq.location_id === filterLocationId)
    : equipmentList

  const filterLocationName = locationsList.find((l) => l.id === filterLocationId)?.name || null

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
            {isFromDatabase ? t.sourceDb : t.sourceDemo}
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
                    <td className="px-6 py-4 text-muted">{eq.category || t.general}</td>
                    <td className="px-6 py-4 text-muted">
                      <div>{eq.serial_number || t.noSn}</div>
                      <div className="text-xs text-muted/70">{eq.vendor || t.noVendor}</div>
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge status={eq.status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <a
                        href={`/maintenance?equipment=${eq.id}`}
                        className="text-xs font-medium text-accent hover:underline"
                      >
                        {t.maintenanceAction}
                      </a>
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
