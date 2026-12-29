'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'

export async function addContractor(formData: FormData) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const company_name = formData.get('company_name') as string
  const contact_person = formData.get('contact_person') as string
  const email = formData.get('email') as string
  const phone = formData.get('phone') as string
  const specialty = formData.get('specialty') as string

  const { error } = await supabase.from('contractors').insert({
    user_id: user?.id || null,
    company_name,
    contact_person,
    email,
    phone,
    specialty,
  })

  if (error) {
    throw new Error(`Failed to add contractor: ${error.message}`)
  }

  revalidatePath('/contractors')
}

export async function deleteContractor(id: string) {
  const supabase = await createClient()

  const { error } = await supabase.from('contractors').delete().eq('id', id)

  if (error) {
    throw new Error(`Failed to delete contractor: ${error.message}`)
  }

  revalidatePath('/contractors')
}

export async function generateUploadToken(formData: FormData): Promise<string> {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const contractor_id = formData.get('contractor_id') as string
  const location_id = formData.get('location_id') as string
  const equipment_id = formData.get('equipment_id') as string
  const task_description = formData.get('task_description') as string

  if (!contractor_id) {
    throw new Error('Contractor ID is required')
  }

  const token = crypto.randomUUID()
  const expires_at = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()

  const { error } = await supabase.from('contractor_upload_tokens').insert({
    contractor_id,
    location_id: location_id || null,
    equipment_id: equipment_id || null,
    task_description: task_description || null,
    max_uses: 1,
    uses_count: 0,
    token,
    status: 'pending',
    expires_at,
    user_id: user?.id || null,
  })

  if (error) {
    throw new Error(`Failed to generate upload token: ${error.message}`)
  }

  revalidatePath('/contractors')
  return token
}

export async function revokeUploadToken(tokenId: string) {
  const supabase = await createClient()

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    throw new Error('Unauthorized')
  }

  const { error } = await supabase
    .from('contractor_upload_tokens')
    .update({
      revoked_at: new Date().toISOString(),
      status: 'expired',
    })
    .eq('id', tokenId)
    .eq('user_id', user.id)

  if (error) {
    throw new Error(`Failed to revoke upload token: ${error.message}`)
  }

  revalidatePath('/contractors')
}
