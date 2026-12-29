import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    const { data: records, error } = await supabase
      .from('maintenance_records')
      .select('*, equipment(name, location_id, locations(name))');

    if (error) {
      return NextResponse.json(
        { error: 'Failed to fetch maintenance records from Supabase', details: error.message },
        { status: 500 }
      );
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const todayStr = today.toISOString().split('T')[0];

    const thirtyDaysAhead = new Date(today);
    thirtyDaysAhead.setDate(today.getDate() + 30);
    const thirtyDaysStr = thirtyDaysAhead.toISOString().split('T')[0];

    const targetRecords = (records || []).filter((record: any) => {
      const dueDate = record.due_date || record.service_date;
      if (!dueDate) return false;
      return dueDate < todayStr || (dueDate >= todayStr && dueDate <= thirtyDaysStr);
    }).map((record: any) => {
      const dueDate = record.due_date || record.service_date;
      const isOverdue = dueDate < todayStr;
      return {
        id: record.id,
        title: record.title,
        dueDate,
        status: isOverdue ? 'overdue' : 'expiring',
        equipmentName: record.equipment?.name || 'Nie przypisano',
        locationName: record.equipment?.locations?.name || 'Brak lokalizacji',
        technician: record.technician || 'Brak',
      };
    });

    const resendApiKey = process.env.RESEND_API_KEY;

    if (resendApiKey) {
      let body: any = {};
      try {
        body = await request.json();
      } catch {
        // empty body is fine
      }
      const recipientEmail = body.email || process.env.NOTIFICATION_EMAIL || 'delivered@resend.dev';

      const htmlContent = `
        <h2>Raport Przeglądów Technicznych</h2>
        <p>Znaleziono <strong>${targetRecords.length}</strong> przeglądów wymagających uwagi (przeterminowane lub wygasające w ciągu 30 dni):</p>
        <ul>
          ${targetRecords.map((r: any) => `
            <li>
              <strong>${r.title}</strong> (${r.equipmentName} - ${r.locationName})<br/>
              Termin: <span style="color: ${r.status === 'overdue' ? 'red' : 'orange'}">${r.dueDate}</span> (${r.status === 'overdue' ? 'Przeterminowane' : 'Wygasające wkrótce'})<br/>
              Serwisant: ${r.technician}
            </li>
          `).join('')}
        </ul>
      `;

      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL || 'Kitchen Compliance <onboarding@resend.dev>',
          to: [recipientEmail],
          subject: `[Kitchen Compliance] Raport przeglądów: ${targetRecords.length} wymaga uwagi`,
          html: htmlContent,
        }),
      });

      if (!resendRes.ok) {
        const errorData = await resendRes.text();
        return NextResponse.json(
          {
            success: false,
            error: 'Failed to send email via Resend API',
            details: errorData,
            recordsCount: targetRecords.length,
            records: targetRecords,
          },
          { status: 500 }
        );
      }

      const resendData = await resendRes.json();

      return NextResponse.json({
        success: true,
        sent: true,
        message: 'Notification sent successfully via Resend API',
        recordsCount: targetRecords.length,
        records: targetRecords,
        resendResponse: resendData,
      });
    } else {
      return NextResponse.json({
        success: true,
        sent: false,
        simulation: true,
        message: 'Simulation mode: RESEND_API_KEY not configured. Returning summary JSON.',
        recordsCount: targetRecords.length,
        records: targetRecords,
      });
    }
  } catch (error: any) {
    console.error('Error in notifications route:', error);
    return NextResponse.json(
      { success: false, error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
