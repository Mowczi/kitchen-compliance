'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

export async function selectPlan(planTier: 'starter' | 'growth' | 'business') {
  const supabase = await createClient();

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError || !user) {
    throw new Error('Unauthorized');
  }

  const locationLimits: Record<'starter' | 'growth' | 'business', number> = {
    starter: 3,
    growth: 15,
    business: 50,
  };

  const maxLocations = locationLimits[planTier];

  // Miejsce na przekierowanie do Stripe Checkout Session w produkcji
  const { error: upsertError } = await supabase.from('subscriptions').upsert(
    {
      user_id: user.id,
      plan_tier: planTier,
      max_locations: maxLocations,
      status: 'active',
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'user_id' }
  );

  if (upsertError) {
    throw new Error(`Failed to update subscription: ${upsertError.message}`);
  }

  revalidatePath('/billing');
}
