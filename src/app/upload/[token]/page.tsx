import { createClient } from '@supabase/supabase-js';
import { UploadForm } from './upload-form';

export const instant = false;

interface PageProps {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

export default async function ContractorUploadPage({ params, searchParams }: PageProps) {
  const resolvedParams = await params;
  const token = resolvedParams?.token;
  const resolvedSearchParams = await searchParams;
  const uploaded = resolvedSearchParams?.uploaded === '1';

  if (uploaded) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
        <div className="max-w-md w-full bg-white text-slate-900 rounded-xl shadow-lg p-8 border border-gray-100 text-center">
          <div className="bg-emerald-50 border border-emerald-300 text-emerald-900 p-6 rounded-xl text-center space-y-2">
            <h2 className="text-lg font-bold text-emerald-900">Dokument został pomyślnie przesłany!</h2>
            <p className="text-sm text-emerald-800">
              Dziękujemy. Protokół trafił do systemu i ten jednorazowy link został zamknięty.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
        <div className="max-w-md w-full bg-white text-slate-900 rounded-xl shadow-lg p-8 border border-gray-100 text-center">
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg">
            Ten link wygasł, został unieważniony lub został już wykorzystany.
          </div>
        </div>
      </div>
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
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
        <div className="max-w-md w-full bg-white text-slate-900 rounded-xl shadow-lg p-8 border border-gray-100 text-center">
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-sm rounded-lg">
            Ten link wygasł, został unieważniony lub został już wykorzystany.
          </div>
        </div>
      </div>
    );
  }

  let locationName: string | null = null;
  if (tokenData.location_id !== null && tokenData.location_id !== undefined) {
    const { data: locationData } = await supabase
      .from('locations')
      .select('name')
      .eq('id', tokenData.location_id)
      .single();

    locationName = locationData?.name || null;
  }

  return (
    <UploadForm
      token={token}
      locationName={locationName}
      taskDescription={tokenData.task_description || null}
    />
  );
}
