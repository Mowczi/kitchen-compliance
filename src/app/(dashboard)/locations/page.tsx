import { createClient } from '@/lib/supabase/server'
import { StatusBadge } from '@/components/dashboard/status-badge'
import { ConfirmDeleteButton } from '@/components/ConfirmDeleteButton'
import type { ComplianceStatus } from '@/lib/types'
import { revalidatePath } from 'next/cache'
import { connection } from 'next/server'
import { redirect } from 'next/navigation'
import { cookies } from 'next/headers'
import { getLangFromCookie } from '@/lib/i18n'

export type LocationRecord = {
  id: string
  name: string
  address?: string
  city?: string
  type?: string
  status: ComplianceStatus
  created_at?: string
}

async function addLocation(formData: FormData) {
  'use server'

  const name = formData.get('name') as string
  const city = formData.get('city') as string
  const address = formData.get('address') as string
  const type = formData.get('type') as string || 'Restaurant'
  const status = (formData.get('status') as ComplianceStatus) || 'compliant'

  if (!name) return

  const supabase = await createClient()

  const { data: { user } } = await supabase.auth.getUser()

  let maxLocations = 3
  if (user) {
    const { data: subscription } = await supabase
      .from('subscriptions')
      .select('max_locations, status')
      .eq('user_id', user.id)
      .single()

    if (subscription?.max_locations != null) {
      maxLocations = subscription.max_locations
    }
  }

  const { count } = await supabase
    .from('locations')
    .select('*', { count: 'exact', head: true })

  if ((count ?? 0) >= maxLocations) {
    redirect('/billing?limit=true')
  }

  const { error } = await supabase.from('locations').insert({
    name,
    address,
    city,
    type,
    status,
  })

  if (error) {
    redirect(`/locations?add=true&error=${encodeURIComponent(error.message)}`)
  }

  revalidatePath('/locations')
  redirect('/locations')
}

async function updateLocation(formData: FormData) {
  'use server'

  const id = formData.get('id') as string
  const name = formData.get('name') as string
  const city = formData.get('city') as string
  const address = formData.get('address') as string
  const type = formData.get('type') as string || 'Restaurant'
  const status = (formData.get('status') as ComplianceStatus) || 'compliant'

  if (!id || !name) return

  const supabase = await createClient()
  const { error } = await supabase.from('locations').update({
    name,
    address,
    city,
    type,
    status,
  }).eq('id', id)

  if (error) {
    redirect(`/locations?edit=${id}&error=${encodeURIComponent(error.message)}`)
  }

  revalidatePath('/locations')
  redirect('/locations')
}

async function deleteLocation(formData: FormData) {
  'use server'

  const id = formData.get('id') as string
  if (!id) return

  const supabase = await createClient()
  const { error } = await supabase.from('locations').delete().eq('id', id)

  if (error) {
    redirect(`/locations?error=${encodeURIComponent(error.message)}`)
  }

  revalidatePath('/locations')
  redirect('/locations')
}

function getDisplayType(type?: string, lang?: string) {
  const t = type || 'Restaurant'
  if (lang !== 'pl') return t
  switch (t) {
    case 'Restaurant':
      return 'Restauracja'
    case 'Central Kitchen':
      return 'Kuchnia centralna'
    case 'Hotel Kitchen':
      return 'Kuchnia hotelowa'
    case 'Catering':
      return 'Catering'
    default:
      return t
  }
}

export default async function LocationsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  await connection()
  const cookieStore = await cookies()
  const lang = getLangFromCookie(cookieStore.get('lang')?.value)

  const resolvedSearchParams = await searchParams
  const showAdd = resolvedSearchParams.add === 'true'
  const editId = typeof resolvedSearchParams.edit === 'string' ? resolvedSearchParams.edit : null
  const actionError = typeof resolvedSearchParams.error === 'string' ? resolvedSearchParams.error : null

  let locations: LocationRecord[] = []
  let fetchErrorMsg: string | null = null

  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('locations')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      fetchErrorMsg = error.message
    } else if (data) {
      locations = data as LocationRecord[]
    }
  } catch (err: any) {
    fetchErrorMsg = err?.message || String(err)
    console.warn('Supabase fetch failed:', err)
  }

  const locationToEdit = editId ? locations.find((l) => l.id === editId) : null

  return (
    <div className="mx-auto max-w-7xl space-y-8">
      {(actionError || fetchErrorMsg) && (
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800 shadow-sm">
          <p className="font-semibold">{lang === 'pl' ? 'Błąd Supabase:' : 'Supabase Error:'}</p>
          <p>{actionError || fetchErrorMsg}</p>
        </div>
      )}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-ink">
            {lang === 'pl' ? 'Lokalizacje' : 'Locations'}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {lang === 'pl'
              ? 'Zarządzaj placówkami gastronomicznymi, od kuchni hotelowych po sale jadalne, i monitoruj ich status zgodności.'
              : 'Manage food service locations, from hotel kitchens to dining rooms, and monitor their compliance status.'}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <span className="inline-flex items-center rounded-md bg-card px-3 py-1.5 text-xs font-medium text-muted border border-line shadow-sm">
            {lang === 'pl' ? 'Baza danych Supabase' : 'Supabase Database'}
          </span>
          <a
            href={showAdd ? '/locations' : '/locations?add=true'}
            className="inline-flex items-center justify-center rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-accent/90 transition-colors"
          >
            {showAdd
              ? (lang === 'pl' ? 'Zamknij formularz' : 'Close form')
              : (lang === 'pl' ? '+ Dodaj lokalizację' : '+ Add Location')}
          </a>
        </div>
      </div>

      {showAdd && (
        <section className="rounded-xl border border-line bg-card p-6 shadow-sm">
          <h2 className="text-lg font-medium text-ink mb-4">
            {lang === 'pl' ? 'Dodaj nową lokalizację' : 'Add New Location'}
          </h2>
          <form action={addLocation} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label className="block text-xs font-medium text-muted mb-1">
                {lang === 'pl' ? 'Nazwa lokalizacji *' : 'Location Name *'}
              </label>
              <input
                type="text"
                name="name"
                required
                placeholder={lang === 'pl' ? 'np. Warszawa Mokotów' : 'e.g. Warsaw Mokotow'}
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1">
                {lang === 'pl' ? 'Miasto' : 'City'}
              </label>
              <input
                type="text"
                name="city"
                placeholder={lang === 'pl' ? 'np. Warszawa' : 'e.g. Warsaw'}
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1">
                {lang === 'pl' ? 'Adres' : 'Address'}
              </label>
              <input
                type="text"
                name="address"
                placeholder={lang === 'pl' ? 'np. ul. Puławska 12' : 'e.g. 12 Pulawska St.'}
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1">
                {lang === 'pl' ? 'Typ lokalizacji' : 'Location Type'}
              </label>
              <input
                type="text"
                name="type"
                defaultValue="Restaurant"
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1">
                {lang === 'pl' ? 'Początkowy status' : 'Initial Status'}
              </label>
              <select
                name="status"
                defaultValue="compliant"
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              >
                <option value="compliant">{lang === 'pl' ? 'Zgodny' : 'Compliant'}</option>
                <option value="expiring">{lang === 'pl' ? 'Wygasający' : 'Expiring'}</option>
                <option value="overdue">{lang === 'pl' ? 'Zaległy' : 'Overdue'}</option>
              </select>
            </div>
            <div className="flex items-end">
              <button
                type="submit"
                className="w-full rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-accent/90 transition-colors"
              >
                {lang === 'pl' ? 'Zapisz lokalizację w bazie Supabase' : 'Save Location to Supabase'}
              </button>
            </div>
          </form>
        </section>
      )}

      {locationToEdit && (
        <section className="rounded-xl border border-line bg-card p-6 shadow-sm">
          <h2 className="text-lg font-medium text-ink mb-4">
            {lang === 'pl' ? `Edytuj lokalizację: ${locationToEdit.name}` : `Edit Location: ${locationToEdit.name}`}
          </h2>
          <form action={updateLocation} className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <input type="hidden" name="id" value={locationToEdit.id} />
            <div>
              <label className="block text-xs font-medium text-muted mb-1">
                {lang === 'pl' ? 'Nazwa lokalizacji *' : 'Location Name *'}
              </label>
              <input
                type="text"
                name="name"
                defaultValue={locationToEdit.name}
                required
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1">
                {lang === 'pl' ? 'Miasto' : 'City'}
              </label>
              <input
                type="text"
                name="city"
                defaultValue={locationToEdit.city || ''}
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1">
                {lang === 'pl' ? 'Adres' : 'Address'}
              </label>
              <input
                type="text"
                name="address"
                defaultValue={locationToEdit.address || ''}
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1">
                {lang === 'pl' ? 'Typ lokalizacji' : 'Location Type'}
              </label>
              <input
                type="text"
                name="type"
                defaultValue={locationToEdit.type || 'Restaurant'}
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1">
                {lang === 'pl' ? 'Status' : 'Status'}
              </label>
              <select
                name="status"
                defaultValue={locationToEdit.status}
                className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              >
                <option value="compliant">{lang === 'pl' ? 'Zgodny' : 'Compliant'}</option>
                <option value="expiring">{lang === 'pl' ? 'Wygasający' : 'Expiring'}</option>
                <option value="overdue">{lang === 'pl' ? 'Zaległy' : 'Overdue'}</option>
              </select>
            </div>
            <div className="flex items-end gap-2">
              <a
                href="/locations"
                className="w-1/2 rounded-lg border border-line px-4 py-2 text-center text-sm font-medium text-muted hover:bg-canvas transition-colors"
              >
                {lang === 'pl' ? 'Anuluj' : 'Cancel'}
              </a>
              <button
                type="submit"
                className="w-1/2 rounded-lg bg-accent px-4 py-2 text-sm font-medium text-white shadow-sm hover:bg-accent/90 transition-colors"
              >
                {lang === 'pl' ? 'Zapisz zmiany' : 'Save Changes'}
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
                <th className="px-6 py-3">{lang === 'pl' ? 'Nazwa lokalizacji' : 'Location Name'}</th>
                <th className="px-6 py-3">{lang === 'pl' ? 'Typ' : 'Type'}</th>
                <th className="px-6 py-3">{lang === 'pl' ? 'Miasto / Adres' : 'City / Address'}</th>
                <th className="px-6 py-3">{lang === 'pl' ? 'Status zgodności' : 'Compliance Status'}</th>
                <th className="px-6 py-3 text-right">{lang === 'pl' ? 'Akcje' : 'Actions'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-sm">
              {locations.map((loc) => (
                <tr key={loc.id} className="hover:bg-canvas/40 transition-colors">
                  <td className="px-6 py-4 font-medium text-ink">{loc.name}</td>
                  <td className="px-6 py-4 text-muted">{getDisplayType(loc.type, lang)}</td>
                  <td className="px-6 py-4 text-muted">
                    {loc.city ? `${loc.city}, ` : ''}{loc.address || (lang === 'pl' ? 'Brak adresu' : 'No address')}
                  </td>
                  <td className="px-6 py-4">
                    <StatusBadge status={loc.status} lang={lang} />
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-3">
                      <a
                        href={`/equipment?location=${loc.id}`}
                        className="text-xs font-medium text-accent hover:underline"
                      >
                        {lang === 'pl' ? 'Sprzęt →' : 'Equipment →'}
                      </a>
                      <a
                        href={`/locations?edit=${loc.id}`}
                        className="text-xs font-medium text-ink hover:underline"
                      >
                        {lang === 'pl' ? 'Edytuj' : 'Edit'}
                      </a>
                      <form action={deleteLocation}>
                        <input type="hidden" name="id" value={loc.id} />
                        <ConfirmDeleteButton lang={lang} />
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
              {locations.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-muted">
                    {lang === 'pl'
                      ? 'Nie znaleziono lokalizacji w bazie danych. Użyj przycisku „+ Dodaj lokalizację” powyżej.'
                      : 'No locations found in database. Use the “+ Add Location” button above.'}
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
