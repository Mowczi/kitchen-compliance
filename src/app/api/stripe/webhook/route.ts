import { NextResponse, type NextRequest } from 'next/server';
import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: NextRequest) {
  const body = await req.text();
  const sig = req.headers.get('stripe-signature');

  if (!sig) {
    return NextResponse.json({ error: 'Missing stripe-signature header' }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err: any) {
    console.error(`Webhook signature verification failed: ${err.message}`);
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
  }

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  try {
    if (event.type === 'checkout.session.completed') {
      const session = event.data.object as Stripe.Checkout.Session;
      const userId = session.metadata?.userId;
      const planTier = session.metadata?.planTier || 'starter';

      if (userId) {
        let maxLocations = 3;
        if (planTier === 'growth') {
          maxLocations = 15;
        } else if (planTier === 'business') {
          maxLocations = 50;
        }

        await supabase.from('subscriptions').upsert(
          {
            user_id: userId,
            plan_tier: planTier,
            max_locations: maxLocations,
            stripe_customer_id: session.customer as string,
            stripe_subscription_id: session.subscription as string,
            status: 'active',
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id' }
        );
      }
    } else if (event.type === 'customer.subscription.updated') {
      const subscription = event.data.object as Stripe.Subscription;
      const priceId = subscription.items.data[0]?.price?.id;

      let planTier = subscription.metadata?.planTier || 'starter';
      if (priceId === process.env.STRIPE_PRICE_GROWTH) {
        planTier = 'growth';
      } else if (priceId === process.env.STRIPE_PRICE_BUSINESS) {
        planTier = 'business';
      } else if (priceId === process.env.STRIPE_PRICE_STARTER) {
        planTier = 'starter';
      }

      let maxLocations = 3;
      if (planTier === 'growth') {
        maxLocations = 15;
      } else if (planTier === 'business') {
        maxLocations = 50;
      }

      await supabase
        .from('subscriptions')
        .update({
          plan_tier: planTier,
          max_locations: maxLocations,
          status: subscription.status,
          current_period_end: new Date(((subscription as any).current_period_end ?? subscription.items?.data?.[0]?.current_period_end) * 1000).toISOString(),
          updated_at: new Date().toISOString(),
        })
        .or(`stripe_subscription_id.eq.${subscription.id},stripe_customer_id.eq.${subscription.customer}`);
    } else if (event.type === 'customer.subscription.deleted') {
      const subscription = event.data.object as Stripe.Subscription;

      await supabase
        .from('subscriptions')
        .update({
          status: 'canceled',
          plan_tier: 'starter',
          max_locations: 3,
          updated_at: new Date().toISOString(),
        })
        .eq('stripe_subscription_id', subscription.id);
    }

    return NextResponse.json({ received: true });
  } catch (err: any) {
    console.error('Supabase webhook handling error:', err);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
