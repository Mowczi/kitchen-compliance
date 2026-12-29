import { cookies } from 'next/headers';
import { connection } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import BillingClient from './billing-client';

export default async function BillingPage() {
  await connection();
  const cookieStore = await cookies();
  const langCookie = cookieStore.get('lang')?.value;
  const lang: 'en' | 'pl' = langCookie === 'pl' ? 'pl' : 'en';

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  let currentPlan = 'starter';
  let status = 'trialing';
  let maxLocations = 3;

  if (user) {
    const { data: subscription } = await supabase
      .from('subscriptions')
      .select('plan_tier, status, max_locations')
      .eq('user_id', user.id)
      .single();

    if (subscription) {
      currentPlan = (subscription.plan_tier ?? 'starter') as 'starter' | 'growth' | 'business' | 'enterprise';
      status = subscription.status ?? 'trialing';
      maxLocations = subscription.max_locations ?? 3;
    }
  }

  const { count } = await supabase
    .from('locations')
    .select('*', { count: 'exact', head: true });

  const locationsCount = count ?? 0;

  return (
    <BillingClient
      currentPlan={currentPlan as "starter" | "growth" | "business" | "enterprise"}
      status={status}
      maxLocations={maxLocations}
      locationsCount={locationsCount}
      lang={lang}
    />
  );
}
