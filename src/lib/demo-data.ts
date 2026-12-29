import type { DashboardData } from "@/lib/types";

/**
 * Static demo data for the first UI shell.
 * Replace `getDashboardData` with a Supabase query without changing the view components.
 */
const dashboardData: DashboardData = {
  organization: {
    id: "org_centrum",
    name: "Centrum Restaurant Group",
  },
  user: {
    id: "user_anna_nowak",
    name: "Anna Nowak",
    role: "Compliance Manager",
    initials: "AN",
  },
  kpis: {
    totalLocations: 12,
    compliantPercent: 88,
    expiringSoon: 4,
    overdueOrMissing: 2,
  },
  urgentActions: [
    {
      id: "act_waw_hoods",
      locationId: "loc_waw_centrum",
      locationName: "Warszawa Centrum",
      requirement: "Czyszczenie wentylacji i okapów",
      vendorName: "Vent-Serwis Sp. z o.o.",
      dueDate: "2026-12-18",
      status: "overdue",
    },
    {
      id: "act_krk_grease",
      locationId: "loc_krk_kazimierz",
      locationName: "Kraków Kazimierz",
      requirement: "Przegląd separatora tłuszczu",
      vendorName: "EkoTłuszcz Kraków",
      dueDate: "2026-12-22",
      status: "overdue",
    },
    {
      id: "act_wro_fire",
      locationId: "loc_wro_rynek",
      locationName: "Wrocław Rynek",
      requirement: "Protokół PPOŻ / gaśnice",
      vendorName: "FireGuard Polska",
      dueDate: "2027-01-06",
      status: "expiring",
    },
    {
      id: "act_gdn_water",
      locationId: "loc_gdn_dlugi",
      locationName: "Gdańsk Długi Targ",
      requirement: "Badanie wody — legionella",
      vendorName: "LabAqua Północ",
      dueDate: "2027-01-12",
      status: "expiring",
    },
    {
      id: "act_poz_gas",
      locationId: "loc_poz_rynek",
      locationName: "Poznań Stary Rynek",
      requirement: "Przegląd instalacji gazowej",
      vendorName: "Gaz-Tech Serwis",
      dueDate: "2027-01-19",
      status: "expiring",
    },
    {
      id: "act_ldz_pest",
      locationId: "loc_ldz_manufaktura",
      locationName: "Łódź Manufaktura",
      requirement: "Deratyzacja i dezynsekcja",
      vendorName: "DDD Hygiena",
      dueDate: "2027-01-26",
      status: "expiring",
    },
  ],
};

export function getDashboardData(): DashboardData {
  return dashboardData;
}
