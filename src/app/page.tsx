export const instant = false;

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { LandingPage } from '@/components/landing/landing-page';

export default async function Page() {
  const cookieStore = await cookies();
  const langCookie = cookieStore.get('lang')?.value;
  const lang: 'en' | 'pl' = langCookie === 'en' ? 'en' : 'pl';

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect('/dashboard');
  }

  return <LandingPage lang={lang} />;
}
