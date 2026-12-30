import { createClient } from '@/lib/supabase/server'
import DocumentsClient from './documents-client'
import { connection } from 'next/server'
import { cookies } from 'next/headers'

export type DocumentRecord = {
  id: string
  title: string
  category: string
  file_url: string
  file_name: string
  created_at?: string
  location_id?: string
  locations?: { name: string } | null
}

export type LocationOption = {
  id: string
  name: string
}

async function saveMaintenanceRecordAction(formData: FormData) {
  'use server'
  const title = formData.get('title') as string
  const service_company = formData.get('service_company') as string
  const inspection_date = formData.get('inspection_date') as string
  const expiry_date = formData.get('expiry_date') as string
  const location_id = formData.get('location_id') as string

  const supabase = await createClient()
  const { error } = await supabase.from('maintenance_records').insert({
    title,
    vendor_name: service_company,
    technician: service_company,
    service_date: inspection_date || null,
    due_date: expiry_date || null,
    location_id: location_id || null,
    status: 'compliant',
  })

  if (error) {
    throw new Error(error.message)
  }
}

export default async function DocumentsPage({
  searchParams,
}: {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}) {
  await connection()
  const resolvedSearchParams = await searchParams
  const showAdd = resolvedSearchParams.add === 'true'
  const uploadError = typeof resolvedSearchParams.error === 'string' ? resolvedSearchParams.error : null

  const cookieStore = await cookies()
  const langCookie = cookieStore.get('lang')?.value
  const lang: 'en' | 'pl' = langCookie === 'pl' ? 'pl' : 'en'

  let documents: DocumentRecord[] = []
  let locations: LocationOption[] = []
  let isFromDatabase = false
  let dbDebugError: string | null = uploadError

  try {
    const supabase = await createClient()

    const { data: locsData, error: locsError } = await supabase
      .from('locations')
      .select('id, name')
      .order('name')

    if (!locsError && locsData) {
      locations = locsData as LocationOption[]
    }

    const { data: docsData, error: docsError } = await supabase
      .from('documents')
      .select('*')
      .order('created_at', { ascending: false })

    if (docsError) {
      if (!dbDebugError) {
        dbDebugError = `Błąd odczytu tabeli documents: ${docsError.message}`
      }
        } else if (docsData) {
      documents = await Promise.all(
        docsData.map(async (doc) => {
          const matchedLoc = locations.find((l) => l.id === doc.location_id)
          let resolvedUrl = doc.file_url

          if (doc.file_url && doc.file_url.includes('/documents/')) {
            const storagePath = decodeURIComponent(doc.file_url.split('/documents/')[1].split('?')[0])
            const { data: signedData } = await supabase.storage
              .from('documents')
              .createSignedUrl(storagePath, 3600)
            if (signedData?.signedUrl) {
              resolvedUrl = signedData.signedUrl
            }
          }

          return {
            ...doc,
            file_url: resolvedUrl,
            locations: matchedLoc ? { name: matchedLoc.name } : null,
          }
        })
      ) as DocumentRecord[]
      isFromDatabase = true
    }
  } catch (err: unknown) {
    if (!dbDebugError) {
      dbDebugError = `Wyjątek połączenia: ${err instanceof Error ? err.message : String(err)}`
    }
  }

  return (
    <div className="space-y-4">
      {dbDebugError && (
        <div className="mx-auto max-w-7xl rounded-xl border border-red-300 bg-red-50 p-4 text-sm text-red-800">
          <strong>Komunikat błędu:</strong> {dbDebugError}
        </div>
      )}
      <DocumentsClient
        key={documents.map((d) => d.id).join(',')}
        initialDocuments={documents}
        initialLocations={locations}
        isFromDatabase={isFromDatabase}
        showAdd={showAdd}
        saveMaintenanceRecordAction={saveMaintenanceRecordAction}
        lang={lang}
      />
    </div>
  )
}
