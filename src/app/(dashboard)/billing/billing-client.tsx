'use client';

import React, { useState } from 'react';
import { useSearchParams } from 'next/navigation';

interface BillingClientProps {
  currentPlan: 'starter' | 'growth' | 'business' | 'enterprise';
  status: string;
  maxLocations: number;
  locationsCount: number;
  lang: 'en' | 'pl';
}

export default function BillingClient({
  currentPlan,
  status,
  maxLocations,
  locationsCount,
  lang,
}: BillingClientProps) {
  const searchParams = useSearchParams();
  const limit = searchParams.get('limit');
  const success = searchParams.get('success');
  const canceled = searchParams.get('canceled');

  const [loadingPlan, setLoadingPlan] = useState<string | null>(null);
  const [loadingPortal, setLoadingPortal] = useState(false);

  const t = {
    pl: {
      currentPlanTitle: 'Obecny Plan',
      statusLabel: 'Status subskrypcji:',
      usageLabel: 'Wykorzystanie lokalizacji',
      manageBilling: 'Zarządzaj subskrypcją (Stripe Portal)',
      plansTitle: 'Dostępne Plany',
      perMonth: '/ miesiąc',
      currentBadge: 'Aktualny plan',
      selectPlan: 'Wybierz plan',
      customPrice: 'Indywidualnie',
      enterpriseDesc: 'Ponad 50 lokalizacji, dedykowany opiekun, umowa SLA.',
      contactSales: 'Kontakt z działem sprzedaży',
      starterDesc: 'Idealny dla małych restauracji i pojedynczych lokali.',
      growthDesc: 'Dla rozwijających się sieci gastronomicznych.',
      businessDesc: 'Dla dużych, ugruntowanych restauracji i sieci.',
      limitBanner: 'Osiągnięto limit lokalizacji w obecnym planie — ulepsz plan, aby dodać kolejne',
      successBanner: 'Płatność zakończona sukcesem! Subskrypcja została zaktualizowana.',
      canceledBanner: 'Płatność została anulowana.',
    },
    en: {
      currentPlanTitle: 'Current Plan',
      statusLabel: 'Subscription Status:',
      usageLabel: 'Location Usage',
      manageBilling: 'Manage Billing (Stripe Portal)',
      plansTitle: 'Available Plans',
      perMonth: '/ month',
      currentBadge: 'Current Plan',
      selectPlan: 'Select Plan',
      customPrice: 'Custom',
      enterpriseDesc: 'More than 50 locations, dedicated support, custom SLA.',
      contactSales: 'Contact Sales',
      starterDesc: 'Ideal for small restaurants and single locations.',
      growthDesc: 'For growing restaurant chains.',
      businessDesc: 'For large, established restaurants and chains.',
      limitBanner: 'Location limit reached in current plan — upgrade your plan to add more',
      successBanner: 'Payment successful! Subscription has been updated.',
      canceledBanner: 'Payment was canceled.',
    },
  }[lang];

  const plans = [
    {
      id: 'starter',
      name: 'Starter',
      price: '€49',
      locations: lang === 'pl' ? 'Do 3 lokalizacji' : 'Up to 3 locations',
      description: t.starterDesc,
    },
    {
      id: 'growth',
      name: 'Growth',
      price: '€149',
      locations: lang === 'pl' ? 'Do 15 lokalizacji' : 'Up to 15 locations',
      description: t.growthDesc,
    },
    {
      id: 'business',
      name: 'Business',
      price: '€299',
      locations: lang === 'pl' ? 'Do 50 lokalizacji' : 'Up to 50 locations',
      description: t.businessDesc,
    },
    {
      id: 'enterprise',
      name: 'Enterprise',
      price: t.customPrice,
      locations: lang === 'pl' ? 'Ponad 50 lokalizacji' : 'More than 50 locations',
      description: t.enterpriseDesc,
    },
  ];

  const handleSelectPlan = async (planId: string) => {
    if (planId === 'enterprise') return;
    setLoadingPlan(planId);
    try {
      const response = await fetch('/api/stripe/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planTier: planId }),
      });
      const res = await response.json();
      if (res.url) {
        window.location.href = res.url;
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingPlan(null);
    }
  };

  const handleManagePortal = async () => {
    setLoadingPortal(true);
    try {
      const response = await fetch('/api/stripe/portal', {
        method: 'POST',
      });
      const res = await response.json();
      if (res.url) {
        window.location.href = res.url;
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingPortal(false);
    }
  };

  const percentage = Math.min(Math.round((locationsCount / (maxLocations || 1)) * 100), 100);

  return (
    <div className="space-y-8 p-6 max-w-7xl mx-auto">
      {/* Banners */}
      {limit === 'true' && (
        <div className="bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300 px-4 py-3 rounded-lg text-sm">
          {t.limitBanner}
        </div>
      )}
      {success === 'true' && (
        <div className="bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 px-4 py-3 rounded-lg text-sm">
          {t.successBanner}
        </div>
      )}
      {canceled === 'true' && (
        <div className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-300 px-4 py-3 rounded-lg text-sm">
          {t.canceledBanner}
        </div>
      )}

      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-slate-900">
          {lang === 'pl' ? 'Subskrypcja i Płatności' : 'Billing & Subscription'}
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
          {lang === 'pl'
            ? 'Zarządzaj swoim planem abonamentowym oraz limitami lokalizacji.'
            : 'Manage your subscription plan and location limits.'}
        </p>
      </div>

      {/* Current Plan Card */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 pb-6 border-b border-gray-200 dark:border-gray-700">
          <div>
            <div className="flex items-center gap-3">
              <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 uppercase tracking-wide">
                {t.currentPlanTitle}
              </span>
              <span className="text-xl font-bold text-gray-900 dark:text-white capitalize">
                {currentPlan}
              </span>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 flex items-center gap-2">
              <span className="font-medium">{t.statusLabel}</span>
              <span className="px-2 py-0.5 text-xs rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 font-semibold">
                {status || 'Active'}
              </span>
            </p>
          </div>

          <button
            onClick={handleManagePortal}
            disabled={loadingPortal}
            className="px-4 py-2.5 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-sm font-medium rounded-lg hover:bg-gray-800 dark:hover:bg-gray-100 transition-colors shadow-sm disabled:opacity-50"
          >
            {loadingPortal ? '...' : t.manageBilling}
          </button>
        </div>

        {/* Location usage progress */}
        <div className="pt-6">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {t.usageLabel}
            </span>
            <span className="text-sm font-semibold text-gray-900 dark:text-white">
              {locationsCount} / {maxLocations} ({percentage}%)
            </span>
          </div>
          <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-3 overflow-hidden">
            <div
              className="bg-emerald-500 h-3 rounded-full transition-all duration-500"
              style={{ width: `${percentage}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* Plans Section */}
      <div>
        <h2 className="text-xl font-bold text-slate-900 mb-6">
          {t.plansTitle}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans.map((plan) => {
            const isCurrent = currentPlan.toLowerCase() === plan.id;
            return (
              <div
                key={plan.id}
                className={`relative bg-white dark:bg-gray-800 rounded-xl shadow-sm border p-6 flex flex-col justify-between transition-all ${
                  isCurrent
                    ? 'border-emerald-500 ring-2 ring-emerald-500/20 dark:border-emerald-400'
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                }`}
              >
                <div>
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                      {plan.name}
                    </h3>
                    {isCurrent && (
                      <span className="text-xs font-semibold px-2 py-1 bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400 rounded-full">
                        {t.currentBadge}
                      </span>
                    )}
                  </div>
                  <div className="mb-4">
                    <span className="text-3xl font-extrabold text-gray-900 dark:text-white">
                      {plan.price}
                    </span>
                    {plan.id !== 'enterprise' && (
                      <span className="text-sm text-gray-500 dark:text-gray-400 ml-1">
                        {t.perMonth}
                      </span>
                    )}
                  </div>
                  <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 mb-2">
                    {plan.locations}
                  </p>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-6">
                    {plan.description}
                  </p>
                </div>

                <div>
                  {plan.id === 'enterprise' ? (
                    <a
                      href="mailto:contact@kitchencompliance.com"
                      className="w-full inline-block text-center px-4 py-2.5 bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white text-sm font-medium rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                    >
                      {t.contactSales}
                    </a>
                  ) : (
                    <button
                      onClick={() => handleSelectPlan(plan.id)}
                      disabled={isCurrent || loadingPlan === plan.id}
                      className={`w-full px-4 py-2.5 text-sm font-medium rounded-lg transition-colors ${
                        isCurrent
                          ? 'bg-gray-100 text-gray-400 dark:bg-gray-700 dark:text-gray-500 cursor-not-allowed'
                          : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm'
                      }`}
                    >
                      {loadingPlan === plan.id
                        ? '...'
                        : isCurrent
                        ? t.currentBadge
                        : t.selectPlan}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}