import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

export async function GET(request: NextRequest) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !serviceRoleKey) {
    return NextResponse.json({ error: 'Supabase credentials missing' }, { status: 500 });
  }

  const supabase = createClient(supabaseUrl, serviceRoleKey);

  const in7DaysDate = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];

  const { data: records, error } = await supabase
    .from('maintenance_records')
    .select('*')
    .neq('status', 'completed')
    .or(`due_date.lte.${in7DaysDate},and(due_date.is.null,service_date.lte.${in7DaysDate})`);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!records || records.length === 0) {
    return NextResponse.json({ success: true, message: 'No pending records found' });
  }

  const groupedByUser = new Map<string, any[]>();
  for (const record of records) {
    const userId = record.user_id;
    if (!userId) continue;
    if (!groupedByUser.has(userId)) {
      groupedByUser.set(userId, []);
    }
    groupedByUser.get(userId)!.push(record);
  }

  const results = [];

  for (const [userId, userRecords] of groupedByUser.entries()) {
    const { data: userData, error: userError } = await supabase.auth.admin.getUserById(userId);
    if (userError || !userData?.user?.email) {
      continue;
    }

    const email = userData.user.email;
    const listHtml = userRecords
      .map((r) => `<li><strong>${r.title}</strong> (${r.due_date || r.service_date || 'brak daty'})</li>`)
      .join('');

    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
      },
      body: JSON.stringify({
        from: 'KitchenCompliance <onboarding@resend.dev>',
        to: [email],
        subject: `Przypomnienie o przeglądach technicznych (${userRecords.length})`,
        html: `<p>Masz <strong>${userRecords.length}</strong> zaległych lub zbliżających się przeglądów wymagających uwagi:</p><ul>${listHtml}</ul><p><a href="https://kitchen-compliance-five.vercel.app/maintenance">Otwórz harmonogram w KitchenCompliance</a></p>`,
      }),
    });

    const resendBody = await res.json().catch(() => ({}));
    results.push({ userId, email, status: res.status, resend: resendBody });
  }

  return NextResponse.json({ success: true, processed: results.length, details: results });
}
