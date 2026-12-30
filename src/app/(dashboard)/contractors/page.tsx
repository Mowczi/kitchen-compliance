import { createClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'
import { getLangFromCookie } from '@/lib/i18n'
import { connection } from 'next/server'
import { ConfirmDeleteButton } from '@/components/ConfirmDeleteButton'
import { CopyButton } from './copy-button'
import { redirect } from 'next/navigation'
import Link from 'next/link'

export default async function ContractorsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  await connection()
  const cookieStore = await cookies()
  const lang = getLangFromCookie(cookieStore.get('lang')?.value)
  const resolvedParams = await searchParams
  const editId = typeof resolvedParams?.edit === 'string' ? resolvedParams.edit : undefined

  let contractors: any[] = []
  let locations: any[] = []
  let tokens: any[] = []

  const supabase = await createClient()

  try {
    const [contractorsRes, locationsRes, tokensRes] = await Promise.all([
      supabase.from('contractors').select('*').order('created_at', { ascending: false }),
      supabase.from('locations').select('*').order('name', { ascending: true }),
      supabase.from('contractor_upload_tokens').select('*').order('created_at', { ascending: false }),
    ])

    if (contractorsRes.data) contractors = contractorsRes.data
    if (locationsRes.data) locations = locationsRes.data
    if (tokensRes.data) tokens = tokensRes.data
  } catch (err) {
    console.error('Error fetching contractors data:', err)
  }

  const editingContractor = editId ? contractors.find((c) => c.id === editId) : null

    async function createContractor(formData: FormData) {
    'use server'
    const name = formData.get('name') as string
    const email = formData.get('email') as string
    const phone = formData.get('phone') as string
    const contact_person = formData.get('contact_person') as string

    const sb = await createClient()
    const { data: { user } } = await sb.auth.getUser()

    const { error } = await sb.from('contractors').insert({
      user_id: user?.id,
      company_name: name,
      contact_person: contact_person || null,
      email: email || null,
      phone: phone || null,
    })

    if (error) {
      redirect(`/contractors?error=${encodeURIComponent(error.message)}`)
    }
    redirect('/contractors')
  }


  async function updateContractor(formData: FormData) {
    'use server'
    if (!editId) return
    const name = formData.get('name') as string
    const email = formData.get('email') as string
    const phone = formData.get('phone') as string
    const location_id = formData.get('location_id') as string
    const contact_person = formData.get('contact_person') as string

    const sb = await createClient()
    await sb
      .from('contractors')
      .update({
        name,
        email: email || null,
        phone: phone || null,
        location_id: location_id || null,
        contact_person: contact_person || null,
      })
      .eq('id', editId)
    redirect('/contractors')
  }

  async function deleteContractor(id: string) {
    'use server'
    const sb = await createClient()
    await sb.from('contractors').delete().eq('id', id)
    redirect('/contractors')
  }

    async function generateToken(contractorId: string) {
    'use server'
    const sb = await createClient()
    const { data: { user } } = await sb.auth.getUser()
    const token = crypto.randomUUID()
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
    await sb.from('contractor_upload_tokens').insert({
      user_id: user?.id,
      contractor_id: contractorId,
      token,
      expires_at: expiresAt,
    })
    redirect('/contractors')
  }

  const isPl = lang === 'pl'

  return (
    <div className="space-y-6 p-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">
            {isPl ? 'Wykonawcy' : 'Contractors'}
          </h1>
          <p className="text-sm text-muted">
            {isPl
              ? 'Zarządzaj zewnętrznymi wykonawcami i linkami do przesyłania dokumentów.'
              : 'Manage external contractors and document upload links.'}
          </p>
        </div>
      </div>

      {/* Edit Form Modal / Section */}
      {editId && (
        <div className="rounded-xl border border-line bg-card p-6 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-ink">
              {isPl ? 'Edytuj wykonawcę' : 'Edit Contractor'}
            </h2>
            <Link
              href="/contractors"
              className="text-xs font-medium text-muted hover:text-ink"
            >
              {isPl ? 'Anuluj' : 'Cancel'}
            </Link>
          </div>
          <form action={updateContractor} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-muted mb-1">
                  {isPl ? 'Nazwa firmy / Wykonawcy' : 'Contractor Name'} *
                </label>
                <input
                  type="text"
                  name="name"
                  defaultValue={editingContractor?.name || ''}
                  required
                  className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted mb-1">
                  {isPl ? 'Osoba kontaktowa' : 'Contact Person'}
                </label>
                <input
                  type="text"
                  name="contact_person"
                  defaultValue={editingContractor?.contact_person || ''}
                  className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted mb-1">
                  {isPl ? 'Email' : 'Email'}
                </label>
                <input
                  type="email"
                  name="email"
                  defaultValue={editingContractor?.email || ''}
                  className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted mb-1">
                  {isPl ? 'Telefon' : 'Phone'}
                </label>
                <input
                  type="text"
                  name="phone"
                  defaultValue={editingContractor?.phone || ''}
                  className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted mb-1">
                  {isPl ? 'Lokalizacja' : 'Location'}
                </label>
                <select
                  name="location_id"
                  defaultValue={editingContractor?.location_id || ''}
                  className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">{isPl ? '-- Wybierz lokalizację --' : '-- Select location --'}</option>
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Link
                href="/contractors"
                className="rounded-lg border border-line px-4 py-2 text-xs font-medium text-muted hover:bg-canvas transition-colors"
              >
                {isPl ? 'Anuluj' : 'Cancel'}
              </Link>
              <button
                type="submit"
                className="rounded-lg bg-primary text-primary-foreground px-4 py-2 text-xs font-medium shadow-sm hover:opacity-90 transition-opacity"
              >
                {isPl ? 'Zapisz zmiany' : 'Save Changes'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Add New Contractor Form */}
      {!editId && (
        <div className="rounded-xl border border-line bg-card p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-ink mb-4">
            {isPl ? 'Dodaj nowego wykonawcę' : 'Add New Contractor'}
          </h2>
          <form action={createContractor} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-muted mb-1">
                  {isPl ? 'Nazwa firmy / Wykonawcy' : 'Contractor Name'} *
                </label>
                <input
                  type="text"
                  name="name"
                  required
                  placeholder={isPl ? 'np. Serwis Gastronomiczny Sp. z o.o.' : 'e.g. Catering Service Ltd.'}
                  className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted mb-1">
                  {isPl ? 'Osoba kontaktowa' : 'Contact Person'}
                </label>
                <input
                  type="text"
                  name="contact_person"
                  placeholder={isPl ? 'np. Jan Kowalski' : 'e.g. John Doe'}
                  className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted mb-1">
                  {isPl ? 'Email' : 'Email'}
                </label>
                <input
                  type="email"
                  name="email"
                  placeholder="kontakt@example.com"
                  className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted mb-1">
                  {isPl ? 'Telefon' : 'Phone'}
                </label>
                <input
                  type="text"
                  name="phone"
                  placeholder="+48 123 456 789"
                  className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-muted mb-1">
                  {isPl ? 'Lokalizacja' : 'Location'}
                </label>
                <select
                  name="location_id"
                  className="w-full rounded-lg border border-line bg-canvas px-3 py-2 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-primary"
                >
                  <option value="">{isPl ? '-- Wybierz lokalizację --' : '-- Select location --'}</option>
                  {locations.map((loc) => (
                    <option key={loc.id} value={loc.id}>
                      {loc.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="rounded-lg bg-accent text-white px-4 py-2 text-xs font-medium shadow-sm hover:bg-accent/90 transition-colors"
              >
                {isPl ? 'Dodaj podwykonawcę' : 'Add Contractor'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Contractors List */}
      <div className="rounded-xl border border-line bg-card shadow-sm overflow-hidden">
        <div className="p-4 border-b border-line">
          <h2 className="text-base font-semibold text-ink">
            {isPl ? 'Lista wykonawców' : 'Contractors List'}
          </h2>
        </div>
        {contractors.length === 0 ? (
          <div className="p-8 text-center text-sm text-muted">
            {isPl ? 'Brak zdefiniowanych wykonawców.' : 'No contractors defined.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm text-ink">
              <thead className="bg-canvas border-b border-line text-xs font-medium text-muted uppercase">
                <tr>
                  <th className="p-4">{isPl ? 'Wykonawca' : 'Contractor'}</th>
                  <th className="p-4">{isPl ? 'Kontakt' : 'Contact'}</th>
                  <th className="p-4">{isPl ? 'Lokalizacja' : 'Location'}</th>
                  <th className="p-4">{isPl ? 'Link do przesyłania' : 'Upload Link'}</th>
                  <th className="p-4 text-right">{isPl ? 'Akcje' : 'Actions'}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {contractors.map((c) => {
                  const loc = locations.find((l) => l.id === c.location_id)
                  const tokenObj = tokens.find((t) => t.contractor_id === c.id && !t.used_at)
                  const uploadUrl = tokenObj ? `/upload/${tokenObj.token}` : null

                  const handleGenToken = generateToken.bind(null, c.id)
                  const handleDelete = deleteContractor.bind(null, c.id)

                  return (
                    <tr key={c.id} className="hover:bg-canvas/50 transition-colors">
                      <td className="p-4 font-medium">
                       <div>{c.company_name || c.name}</div>
                        {c.contact_person && (
                          <div className="text-xs text-muted font-normal">{c.contact_person}</div>
                        )}
                      </td>
                      <td className="p-4 text-xs text-muted">
                        {c.email && <div>{c.email}</div>}
                        {c.phone && <div>{c.phone}</div>}
                      </td>
                      <td className="p-4 text-xs text-muted">
                        {loc ? loc.name : (isPl ? 'Wszystkie' : 'All')}
                      </td>
                      <td className="p-4 text-xs">
                        {uploadUrl ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              readOnly
                              value={`${process.env.NEXT_PUBLIC_APP_URL || 'https://kitchen-compliance-five.vercel.app'}${uploadUrl}`}
                              className="w-48 bg-canvas border border-line rounded px-2 py-1 text-xs text-muted truncate"
                            />
                            <CopyButton
                              url={`${process.env.NEXT_PUBLIC_APP_URL || 'https://kitchen-compliance-five.vercel.app'}${uploadUrl}`}
                              lang={lang}
                            />
                            <a
                              href={uploadUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-primary hover:underline font-medium"
                            >
                              {isPl ? 'Otwórz' : 'Open'}
                            </a>
                          </div>
                        ) : (
                          <form action={handleGenToken}>
                            <button
                              type="submit"
                              className="rounded bg-canvas border border-line px-3 py-1 text-xs font-medium text-ink hover:bg-line/50 transition-colors"
                            >
                              {isPl ? 'Generuj link przesyłania' : 'Generate Upload Link'}
                            </button>
                          </form>
                        )}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/contractors?edit=${c.id}`}
                            className="rounded bg-canvas border border-line px-3 py-1 text-xs font-medium text-ink hover:bg-line/50 transition-colors"
                          >
                            {isPl ? 'Edytuj' : 'Edit'}
                          </Link>

                          <form
                            id={`delete-contractor-${c.id}`}
                            action={handleDelete}
                          >
                            <ConfirmDeleteButton
                              lang={lang}
                              formId={`delete-contractor-${c.id}`}
                            />
                          </form>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
