'use client';

import React from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface LandingPageProps {
  lang: 'en' | 'pl';
}

export function LandingPage({ lang }: LandingPageProps) {
  const router = useRouter();

  const setLanguage = (newLang: 'pl' | 'en') => {
    document.cookie = `lang=${newLang}; path=/; max-age=31536000`;
    router.refresh();
  };

  const t = {
    pl: {
      brand: 'KitchenCompliance',
      login: 'Zaloguj się',
      getStarted: 'Rozpocznij',
      heroTag: 'External Maintenance Compliance OS',
      heroTitle1: 'System zarządzania przeglądami zewnętrznych serwisów',
      heroTitle2: 'dla gastronomii i hoteli',
      heroSubtitle:
        'Pełna kontrola nad przeglądami wentylacji, chłodnictwa, gazu, PPOŻ i dezynsekcji realizowanymi przez zewnętrznych podwykonawców w wielolokalowych sieciach.',
      heroCta: 'Rozpocznij teraz',
      pricingTitle: 'Proste i przejrzyste plany cenowe',
      pricingSubtitle: 'Wybierz rozwiązanie dopasowane do skali Twojej organizacji.',
      popular: 'Najpopularniejszy',
      perMonth: '/mies.',
      customPrice: 'Indywidualnie',
      ctaCard: 'Wybierz plan',
      tiers: [
        {
          name: 'Starter',
          price: '€49',
          desc: 'Idealny dla małych restauracji i pojedynczych lokali.',
          features: [
            'Do 3 lokalizacji',
            'Centralne repozytorium dokumentów',
            'Ewidencja urządzeń i sprzętu',
            'Kalendarz terminów i przeglądów',
            'Podstawowe powiadomienia e-mail',
          ],
        },
        {
          name: 'Growth',
          price: '€149',
          desc: 'Dla rozwijających się sieci gastronomicznych i hoteli.',
          popular: true,
          features: [
            'Do 15 lokalizacji',
            'Portal dla podwykonawców i serwisów',
            'Automatyczne alerty o zbliżających się terminach',
            'Generowanie raportów PDF dla sanepidu i inspekcji',
            'Pełna historia serwisowa urządzeń',
          ],
        },
        {
          name: 'Business',
          price: '€299',
          desc: 'Dla dużych struktur wymagających automatyzacji AI.',
          features: [
            'Do 50 lokalizacji',
            'Wielu administratorów i podział ról',
            'AI Document Reader (automatyczna ekstrakcja danych z protokołów)',
            'Zaawansowane analityki i KPI zgodności',
            'Priorytetowe wsparcie techniczne',
          ],
        },
        {
          name: 'Enterprise',
          price: 'Custom',
          desc: 'Dla korporacji i operatorów hotelowych o skali globalnej.',
          features: [
            '> 50 lokalizacji',
            'Dedykowany opiekun klienta i SLA',
            'Integracje z systemami ERP / BMS',
            'Zaawansowany audyt bezpieczeństwa',
            'Szkolenia dla zespołu w cenie',
          ],
        },
      ],
      footer: '© 2026 KitchenCompliance. Wszelkie prawa zastrzeżone.',
    },
    en: {
      brand: 'KitchenCompliance',
      login: 'Log in',
      getStarted: 'Get Started',
      heroTag: 'External Maintenance Compliance OS',
      heroTitle1: 'External Service & Maintenance Compliance OS',
      heroTitle2: 'for Multi-Location Hospitality & F&B',
      heroSubtitle:
        'Complete control over ventilation, refrigeration, gas, fire protection, and pest control inspections performed by external contractors across multi-site operations.',
      heroCta: 'Get Started',
      pricingTitle: 'Simple, transparent pricing',
      pricingSubtitle: 'Choose the plan that fits your organization’s scale.',
      popular: 'Most Popular',
      perMonth: '/mo',
      customPrice: 'Custom',
      ctaCard: 'Choose Plan',
      tiers: [
        {
          name: 'Starter',
          price: '€49',
          desc: 'Ideal for small restaurants and single locations.',
          features: [
            'Up to 3 locations',
            'Central document repository',
            'Equipment & asset registry',
            'Inspection & deadline calendar',
            'Basic email notifications',
          ],
        },
        {
          name: 'Growth',
          price: '€149',
          desc: 'For growing restaurant chains and hotels.',
          popular: true,
          features: [
            'Up to 15 locations',
            'Subcontractor & service portal',
            'Automatic upcoming inspection alerts',
            'PDF report generation for health inspections',
            'Full equipment service history',
          ],
        },
        {
          name: 'Business',
          price: '€299',
          desc: 'For large operations requiring AI-driven automation.',
          features: [
            'Up to 50 locations',
            'Multi-admin & role-based permissions',
            'AI Document Reader (automatic protocol data extraction)',
            'Advanced compliance analytics & KPIs',
            'Priority technical support',
          ],
        },
        {
          name: 'Enterprise',
          price: 'Custom',
          desc: 'For corporate chains and hotel operators at scale.',
          features: [
            '> 50 locations',
            'Dedicated account manager & SLA',
            'ERP / BMS integrations',
            'Advanced security audit',
            'Team onboarding & training',
          ],
        },
      ],
      footer: '© 2026 KitchenCompliance. All rights reserved.',
    },
  }[lang];

  return (
    <div className="min-h-screen bg-white text-slate-900 selection:bg-emerald-500 selection:text-white">
      {/* Top Navigation */}
      <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-9 h-9 rounded-lg bg-emerald-600 flex items-center justify-center text-white font-bold shadow-sm shadow-emerald-600/30">
              KC
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">
              {t.brand}
            </span>
          </div>

          <div className="flex items-center space-x-4">
            <div className="inline-flex items-center p-1 rounded-lg bg-slate-100 border border-slate-200">
              <button
                onClick={() => setLanguage('pl')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
                  lang === 'pl'
                    ? 'bg-white text-slate-900 shadow-sm font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                PL
              </button>
              <button
                onClick={() => setLanguage('en')}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-all ${
                  lang === 'en'
                    ? 'bg-white text-slate-900 shadow-sm font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                EN
              </button>
            </div>

            <Link
              href="/login"
              className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors shadow-sm shadow-emerald-600/20"
            >
              {t.login}
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-20 pb-24 overflow-hidden bg-gradient-to-b from-emerald-50/50 via-white to-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold mb-6 tracking-wide uppercase">
            <span className="w-2 h-2 rounded-full bg-emerald-600 animate-pulse"></span>
            {t.heroTag}
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 leading-tight mb-6">
            {t.heroTitle1}{' '}
            <span className="text-emerald-600 block sm:inline">{t.heroTitle2}</span>
          </h1>

          <p className="max-w-3xl mx-auto text-lg sm:text-xl text-slate-600 mb-10 leading-relaxed">
            {t.heroSubtitle}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/login"
              className="w-full sm:w-auto px-8 py-4 text-base font-semibold rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-600/25 hover:shadow-emerald-600/40"
            >
              {t.heroCta} &rarr;
            </Link>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-slate-50/50 border-t border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-extrabold text-slate-900 tracking-tight sm:text-4xl mb-4">
              {t.pricingTitle}
            </h2>
            <p className="text-lg text-slate-600">{t.pricingSubtitle}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {t.tiers.map((tier, index) => (
              <div
                key={index}
                className={`relative bg-white rounded-2xl p-6 flex flex-col justify-between border transition-all hover:shadow-xl ${
                  tier.popular
                    ? 'border-emerald-500 shadow-lg ring-2 ring-emerald-500/20'
                    : 'border-slate-200 shadow-sm'
                }`}
              >
                {tier.popular && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-emerald-600 text-white text-xs font-semibold rounded-full uppercase tracking-wider shadow-sm">
                    {t.popular}
                  </div>
                )}

                <div>
                  <h3 className="text-xl font-bold text-slate-900 mb-2">
                    {tier.name}
                  </h3>
                  <p className="text-sm text-slate-500 mb-6 min-h-[40px]">
                    {tier.desc}
                  </p>

                  <div className="flex items-baseline mb-6">
                    <span className="text-4xl font-extrabold tracking-tight text-slate-900">
                      {tier.price}
                    </span>
                    {tier.price !== 'Custom' && (
                      <span className="ml-1 text-sm font-medium text-slate-500">
                        {t.perMonth}
                      </span>
                    )}
                  </div>

                  <ul className="space-y-3 mb-8 text-sm text-slate-700">
                    {tier.features.map((feature, fIdx) => (
                      <li key={fIdx} className="flex items-start gap-2">
                        <svg
                          className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth="2"
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  href="/login"
                  className={`w-full py-3 px-4 rounded-xl text-sm font-semibold text-center transition-colors ${
                    tier.popular
                      ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-md shadow-emerald-600/20'
                      : 'bg-slate-100 text-slate-900 hover:bg-slate-200'
                  }`}
                >
                  {t.ctaCard}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-slate-100 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between text-sm text-slate-500">
          <div className="flex items-center space-x-2 mb-4 sm:mb-0">
            <span className="w-6 h-6 rounded bg-emerald-600 flex items-center justify-center text-white font-bold text-xs">
              KC
            </span>
            <span className="font-semibold text-slate-900">{t.brand}</span>
          </div>
          <div>{t.footer}</div>
        </div>
      </footer>
    </div>
  );
}
