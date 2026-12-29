import { createClient } from '@/lib/supabase/server'
import { cookies } from 'next/headers'
import { getLangFromCookie } from '@/lib/i18n'
import ContractorsClient from './contractors-client'
import { connection } from 'next/server'

export default async function ContractorsPage() {
  await connection()
  const cookieStore = await cookies()
  const lang = getLangFromCookie(cookieStore.get('lang')?.value)

  let contractors: any[] = []
  let locations: any[] = []
  let tokens: any[] = []

  try {
    const supabase = await createClient()

    const [contractorsRes, locationsRes, tokensRes] = await Promise.all([
      supabase.from('contractors').select('*').order('created_at', { ascending: false }),
      supabase.from('locations').select('*').order('name', { ascending: true }),
      supabase.from('contractor_upload_tokens').select('*').order('created_at', { ascending: false }),
    ])

    if (contractorsRes.data) {
      contractors = contractorsRes.data
    }
    if (locationsRes.data) {
      locations = locationsRes.data
    }
    if (tokensRes.data) {
      tokens = tokensRes.data
    }
  } catch (err) {
    console.error('Error fetching contractors, locations, or tokens from Supabase:', err)
  }

  return <ContractorsClient contractors={contractors} locations={locations} tokens={tokens} lang={lang} />
}
