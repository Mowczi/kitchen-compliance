import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const token = url.searchParams.get('token');

    if (!token) {
      return NextResponse.json(
        { valid: false, error: 'Link nieaktywny lub wykorzystany' },
        { status: 403 }
      );
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const { data: tokenData, error: tokenError } = await supabase
      .from('contractor_upload_tokens')
      .select('id, status, expires_at, revoked_at, uses_count, max_uses, task_description, location_id')
      .eq('token', token)
      .single();

    if (
      tokenError ||
      !tokenData ||
      tokenData.status !== 'pending' ||
      tokenData.revoked_at !== null ||
      tokenData.uses_count >= tokenData.max_uses ||
      !tokenData.expires_at ||
      tokenData.expires_at <= new Date().toISOString()
    ) {
      return NextResponse.json(
        { valid: false, error: 'Link nieaktywny lub wykorzystany' },
        { status: 403 }
      );
    }

    let locationName = '';
    if (tokenData.location_id !== null && tokenData.location_id !== undefined) {
      const { data: locationData } = await supabase
        .from('locations')
        .select('name')
        .eq('id', tokenData.location_id)
        .single();

      locationName = locationData?.name || '';
    }

    return NextResponse.json({
      valid: true,
      locationName,
      taskDescription: tokenData.task_description,
    });
  } catch (err: any) {
    return NextResponse.json(
      { valid: false, error: err?.message || 'Internal Server Error' },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const token = formData.get('token');
    const title = formData.get('title');
    const file = formData.get('file') as File;

    if (!token || typeof token !== 'string' || !file || !title || typeof title !== 'string') {
      return NextResponse.json({ error: 'Invalid parameters' }, { status: 400 });
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    const { data: tokenData, error: tokenError } = await supabase
      .from('contractor_upload_tokens')
      .select('*')
      .eq('token', token)
      .eq('status', 'pending')
      .single();

    if (
      tokenError ||
      !tokenData ||
      (tokenData.expires_at && tokenData.expires_at <= new Date().toISOString())
    ) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 400 });
    }

    if (tokenData.revoked_at !== null || tokenData.uses_count >= tokenData.max_uses) {
      return NextResponse.json(
        { error: 'Link wygasł, został unieważniony lub wykorzystany' },
        { status: 403 }
      );
    }

    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    const isValidSize = file.size <= 15 * 1024 * 1024;

    if (!isPdf || !isValidSize) {
      return NextResponse.json({ error: 'Invalid file' }, { status: 400 });
    }

    const fileName = `${Date.now()}-${file.name}`;
    const { error: uploadError } = await supabase.storage
      .from('documents')
      .upload(fileName, file);

    if (uploadError) {
      return NextResponse.json({ error: uploadError.message }, { status: 400 });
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
      return NextResponse.json({ error: insertError.message }, { status: 400 });
    }

    const newUsesCount = (tokenData.uses_count || 0) + 1;
    await supabase
      .from('contractor_upload_tokens')
      .update({
        uses_count: newUsesCount,
        status: newUsesCount >= tokenData.max_uses ? 'completed' : 'pending',
      })
      .eq('token', token);

    return NextResponse.redirect(new URL(`/upload/${token}?uploaded=1`, req.url), 303);
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Internal Server Error' }, { status: 500 });
  }
}
