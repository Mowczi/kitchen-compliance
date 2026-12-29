'use server'

import { createClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'

export async function uploadDocument(formData: FormData) {
  const supabase = await createClient()

  const file = formData.get('file') as File
  const title = formData.get('title') as string
  const category = formData.get('category') as string
  const location_id = formData.get('location_id') as string

  if (!file || file.size === 0) {
    redirect('/documents?add=true&error=' + encodeURIComponent('Nie wybrano pliku PDF lub plik jest pusty.'))
  }

  const file_name = file.name || 'document.pdf'
  const fileExt = file_name.split('.').pop() || 'pdf'
  const uniqueName = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}.${fileExt}`

  const { error: storageError } = await supabase.storage
    .from('documents')
    .upload(uniqueName, file, { cacheControl: '3600', upsert: false })

  if (storageError) {
    redirect('/documents?add=true&error=' + encodeURIComponent(`Błąd Supabase Storage: ${storageError.message}`))
  }

  const { data: publicUrlData } = supabase.storage
    .from('documents')
    .getPublicUrl(uniqueName)

  const file_url = publicUrlData?.publicUrl || uniqueName

  const { error: dbError } = await supabase
    .from('documents')
    .insert({
      title: title || file_name,
      category: category || 'Ogólne',
      location_id: location_id || null,
      file_url,
      file_name,
    })

  if (dbError) {
    redirect('/documents?add=true&error=' + encodeURIComponent(`Błąd bazy danych (documents): ${dbError.message}`))
  }

  revalidatePath('/documents')
  redirect('/documents')
}
