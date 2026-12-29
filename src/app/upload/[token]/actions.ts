'use server';

import { createClient } from '@supabase/supabase-js';

export async function uploadDocumentAction(prevState: any, formData: FormData) {
  try {
    const token = formData.get('token');
    const title = formData.get('title');
    const file = formData.get('file') as File;

    if (!token || typeof token !== 'string' || !file || !title || typeof title !== 'string') {
      return { success: false, error: 'Nieprawidłowe dane formularza.' };
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !serviceRoleKey) {
      return { success: false, error: 'Brak konfiguracji środowiskowej Supabase.' };
    }

    const supabase = createClient(supabaseUrl, serviceRoleKey);

    const { data: tokenData, error: tokenError } = await supabase
      .from('contractor_upload_tokens')
      .select('*')
      .eq('token', token)
      .single();

    if (
      tokenError ||
      !tokenData ||
      tokenData.status === 'completed' ||
      tokenData.revoked_at !== null ||
      tokenData.uses_count >= tokenData.max_uses ||
      (tokenData.expires_at && tokenData.expires_at <= new Date().toISOString())
    ) {
      return { success: false, error: 'Link wygasł, został unieważniony lub wykorzystany.' };
    }

    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const isValidSize = file.size <= 15 * 1024 * 1024;

    if (!isPdf || !isValidSize) {
      return { success: false, error: 'Wymagany jest plik PDF o rozmiarze do 15MB.' };
    }

    const fileName = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;
    const { error: uploadError } = await supabase.storage
      .from('documents')
      .upload(fileName, file);

    if (uploadError) {
      return { success: false, error: uploadError.message };
    }

    const { data: publicUrlData } = supabase.storage
      .from('documents')
      .getPublicUrl(fileName);

    const file_url = publicUrlData.publicUrl;

    const { error: insertError } = await supabase
      .from('documents')
      .insert({
        title,
        category: 'Service Protocol',
        location_id: tokenData.location_id,
        file_url,
        file_name: file.name,
      });

    if (insertError) {
      return { success: false, error: insertError.message };
    }

    const newUsesCount = (tokenData.uses_count || 0) + 1;

    await supabase
      .from('contractor_upload_tokens')
      .update({
        uses_count: newUsesCount,
        status: 'completed',
      })
      .eq('token', token);

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err?.message || 'Wystąpił nieznany błąd serwera.' };
  }
}
