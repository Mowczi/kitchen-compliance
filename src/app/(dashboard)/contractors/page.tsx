import { createClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'
import { getLangFromCookie } from '@/lib/i18n'
import { connection } from 'next/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { ConfirmDeleteButton } from '@/components/ConfirmDeleteButton'

export type ContractorRecord = {
  id: string
  company_name: string
  contact_person?: string
  email?: string
  phone?: string
  specialty?: string
  created_at?: string
}

async function updateContractor(formData: FormData) {
  'use server'

  const id = formData.get('id') as string
  const company_name = formData.get('company_name') as string
  const contact_person = formData.get('contact_person') as string
  const email = formData.get('email') as string
  const phone = formData.get('phone') as string
  const specialty = formData.get('specialty') as string

  if (!id || !company_name) return

  const supabase = await createClient()
  const { error } = await supabase.from('contractors').update({
    company_name,
    contact_person,
    email,
    phone,
    specialty,
  }).eq('id', id)

  if (error) {
    redirect(`/contractors?edit=${id}&error=${encodeURIComponent(error.message)}`)
  }

  revalidatePath('/contractors')
  redirect('/contractors')
}

async function deleteContractor(formData: FormData) {
  'use server'

  const id = formData.get('id') as string
  if (!id) return

  const supabase = await createClient()
  const { error } = await supabase.from('contractors').delete().eq('id', id)

  if (error) {
    redirect(`/contractors?error=${encodeURIComponent(error.message)}`)
  }

  revalidatePath('/contractors')
  redirect('/contractors')
}

async function addContractor(formData: FormData) {
  'use server'

  const company_name = formData.get('company_name') as string
  const contact_person = formData.get('contact_person') as string
  const email = formData.get('email') as string
  const phone = formData.get('phone') as string
  const specialty = formData.get('specialty') as string

  if (!company_name) return

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { error } = await supabase.from('contractors').insert({
    user_id: user?.id || null,
    company_name,
    contact_person,
    email,
    phone,
    specialty,
  })

  if (error) {
    redirect(`/contractors?add=true&error=${encodeURIComponent(error.message)}`)
  }

  revalidatePath('/contractors')
  redirect('/contractors')
}

export default async function ContractorsPage({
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

  let contractors: ContractorRecord[] = []
  let fetchErrorMsg: string | null = actionError

  try {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('contractors')
      .select('*')
      .order('created_at', { ascending: false })

    if (error) {
      fetchErrorMsg = fetchErrorMsg || error.message
    } else if (data) {
      contractors = data as ContractorRecord[]
    }
  } catch (err: any) {
    fetchErrorMsg = fetchErrorMsg || err?.message || String(err)
  }

  const editingContractor = editId ? contractors.find((c) => c.id === editId) : null

  const t = {
    pl: {
      title: 'Podwykonawcy',
      subtitle: 'Zarządzaj podwykonawcami i ich uprawnieniami do przesyłania dokumentów.',
      addContractor: 'Dodaj podwykonawcę',
      company: 'Nazwa firmy',
      contact: 'Osoba kontaktowa',
      email: 'Email',
      phone: 'Telefon',
      specialty: 'Specjalizacja',
      actions: 'Akcje',
      edit: 'Edytuj',
      delete: 'Usuń',
      save: 'Zapisz',
      cancel: 'Anuluj',
      editContractor: 'Edytuj podwykonawcę',
      noContractors: 'Brak podwykonawców.',
      close: 'Zamknij',
    },
    en: {
      title: 'Contractors',
      subtitle: 'Manage contractors and document upload permissions.',
      addContractor: 'Add Contractor',
      company: 'Company Name',
      contact: 'Contact Person',
      email: 'Email',
      phone: 'Phone',
      specialty: 'Specialty',
      actions: 'Actions',
      edit: 'Edit',
      delete: 'Delete',
      save: 'Save',
      cancel: 'Cancel',
      editContractor: 'Edit Contractor',
      noContractors: 'No contractors found.',
      close: 'Close',
    },
  }[lang]

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t.title}</h1>
          <p className="text-sm text-gray-500">{t.subtitle}</p>
        </div>
        <Link
          href="/contractors?add=true"
          className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 transition-colors"
        >
          {t.addContractor}
        </Link>
      </div>

      {fetchErrorMsg && (
        <div className="p-4 bg-red-50 border border-red-200 text-red-700 rounded-md text-sm">
          {fetchErrorMsg}
        </div>
      )}

      {/* Add Modal / Form */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6 space-y-4">
            <h2 className="text-lg font-bold text-gray-900">{t.addContractor}</h2>
            <form action={addContractor} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">{t.company} *</label>
                <input
                  type="text"
                  name="company_name"
                  required
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">{t.contact}</label>
                <input
                  type="text"
                  name="contact_person"
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">{t.email}</label>
                <input
                  type="email"
                  name="email"
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">{t.phone}</label>
                <input
                  type="text"
                  name="phone"
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">{t.specialty}</label>
                <input
                  type="text"
                  name="specialty"
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div className="flex justify-end space-x-3 pt-2">
                <Link
                  href="/contractors"
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  {t.cancel}
                </Link>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700"
                >
                  {t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal / Form (?edit=ID) */}
      {editingContractor && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6 space-y-4">
            <h2 className="text-lg font-bold text-gray-900">{t.editContractor}</h2>
            <form action={updateContractor} className="space-y-4">
              <input type="hidden" name="id" value={editingContractor.id} />
              <div>
                <label className="block text-sm font-medium text-gray-700">{t.company} *</label>
                <input
                  type="text"
                  name="company_name"
                  defaultValue={editingContractor.company_name}
                  required
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">{t.contact}</label>
                <input
                  type="text"
                  name="contact_person"
                  defaultValue={editingContractor.contact_person || ''}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">{t.email}</label>
                <input
                  type="email"
                  name="email"
                  defaultValue={editingContractor.email || ''}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">{t.phone}</label>
                <input
                  type="text"
                  name="phone"
                  defaultValue={editingContractor.phone || ''}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">{t.specialty}</label>
                <input
                  type="text"
                  name="specialty"
                  defaultValue={editingContractor.specialty || ''}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
                />
              </div>
              <div className="flex justify-end space-x-3 pt-2">
                <Link
                  href="/contractors"
                  className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  {t.cancel}
                </Link>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700"
                >
                  {t.save}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Contractors Table */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t.company}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t.contact}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t.email}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t.phone}
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t.specialty}
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                {t.actions}
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {contractors.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-4 text-center text-sm text-gray-500">
                  {t.noContractors}
                </td>
              </tr>
            ) : (
              contractors.map((contractor) => (
                <tr key={contractor.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {contractor.company_name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {contractor.contact_person || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {contractor.email || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {contractor.phone || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {contractor.specialty || '-'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium space-x-3">
                    <Link
                      href={`/contractors?edit=${contractor.id}`}
                      className="text-indigo-600 hover:text-indigo-900"
                    >
                      {t.edit}
                    </Link>
                    <form
                      id={`delete-contractor-${contractor.id}`}
                      action={deleteContractor}
                      className="inline"
                    >
                      <input type="hidden" name="id" value={contractor.id} />
                      <ConfirmDeleteButton
                        lang={lang}
                        formId={`delete-contractor-${contractor.id}`}
                      />
                    </form>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
