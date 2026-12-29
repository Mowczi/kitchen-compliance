export type Language = 'en' | 'pl';

export const translations = {
  en: {
    role: 'Compliance Manager',
    menu: {
      dashboard: 'Dashboard',
      locations: 'Locations',
      equipmentTasks: 'Equipment & Tasks',
      documents: 'Documents',
      maintenanceSchedule: 'Maintenance Schedule',
      contractors: 'Contractors',
      billing: 'Billing & Plan',
    },
    dashboard: {
      title: 'Dashboard',
      subtitle: 'Kitchen Compliance Overview',
      description: 'Kitchen inspections, vendor certificates, and statutory checks across every site.',
      alerts: {
        overdueTitle: 'Overdue Inspections Alert',
        overdueMessage: 'Detected {count} overdue or due today tasks or inspections requiring immediate service intervention.',
        unassignedTitle: 'Alert: Locations Without Assigned Resources',
        unassignedMessage: 'The following locations have no assigned equipment, documents, or maintenance records: {locations}.',
      },
      kpiDescriptions: {
        totalLocations: 'Active kitchen sites monitored',
        compliantItems: 'Items passing statutory checks',
        expiringSoon: 'Requires renewal within 30 days',
        overdueMissing: 'Immediate corrective action needed',
      },
      urgentActions: {
        title: 'Urgent Compliance Actions',
        subtitle: 'Tasks requiring immediate attention across kitchen locations.',
      },
      report: {
        title: 'Official Compliance and Documentation Report',
        subtitle: 'Center Restaurant Group — Location and Equipment Compliance Review',
        datePrefix: 'Report generation date',
        location: 'Location',
        equipment: 'Equipment / Asset',
        inspection: 'Inspection / Requirement',
        dueDate: 'Due Date',
        status: 'Status',
        noEquipment: 'No assigned equipment and documents',
        noInspections: 'No registered inspections',
        noData: 'No location data in database.',
      },
    },
    contractors: {
      title: 'Contractors & Service Providers',
      description: 'Manage external contractors, service partners, and generate direct upload secure links.',
      addContractor: 'Add Contractor',
      companyName: 'Company Name',
      contactPerson: 'Contact Person',
      email: 'Email',
      phone: 'Phone',
      specialization: 'Specialization',
      generateUploadLink: 'Generate Upload Link',
      uploadLink: 'Upload Link',
      copyLink: 'Copy Link',
      linkCopied: 'Link copied to clipboard!',
    },
    kpi: {
      totalLocations: 'Total Locations',
      compliantItems: 'Compliant Items',
      expiringSoon: 'Expiring Soon',
      overdueMissing: 'Overdue / Missing',
    },
    buttons: {
      sendEmailAlert: 'Send Email Alert',
      generateComplianceReport: 'Generate Compliance Report',
      uploadPdf: 'Upload PDF',
    },
    statuses: {
      compliant: 'Compliant',
      expiringSoon: 'Expiring Soon',
      dueToday: 'Due Today',
      overdue: 'Overdue',
    },
  },
  pl: {
    role: 'Menedżer ds. zgodności',
    menu: {
      dashboard: 'Panel główny',
      locations: 'Lokalizacje',
      equipmentTasks: 'Sprzęt i Zadania',
      documents: 'Dokumenty',
      maintenanceSchedule: 'Harmonogram konserwacji',
      contractors: 'Podwykonawcy',
      billing: 'Subskrypcja i Plan',
    },
    dashboard: {
      title: 'Panel główny',
      subtitle: 'Przegląd zgodności kuchni',
      description: 'Inspekcje kuchni, certyfikaty dostawców i kontrolne przeglądy w każdej placówce.',
      alerts: {
        overdueTitle: 'Alert o zaległych inspekcjach',
        overdueMessage: 'Wykryto {count} zaległych lub dzisiejszych zadań lub inspekcji wymagających natychmiastowej interwencji serwisowej.',
        unassignedTitle: 'Alert: Lokalizacje bez przypisanych zasobów',
        unassignedMessage: 'Następujące lokalizacje nie mają przypisanego sprzętu, dokumentów ani rejestrów konserwacji: {locations}.',
      },
      kpiDescriptions: {
        totalLocations: 'Aktywne monitorowane placówki',
        compliantItems: 'Pozycje spełniające wymogi prawne',
        expiringSoon: 'Wymaga odnowienia w ciągu 30 dni',
        overdueMissing: 'Wymagane natychmiastowe działanie korygujące',
      },
      urgentActions: {
        title: 'Pilne działania dotyczące zgodności',
        subtitle: 'Zadania wymagające natychmiastowej uwagi w lokalizacjach kuchennych.',
      },
      report: {
        title: 'Oficjalny raport zgodności i dokumentacji',
        subtitle: 'Center Restaurant Group — Przegląd zgodności lokalizacji i sprzętu',
        datePrefix: 'Data generowania raportu',
        location: 'Lokalizacja',
        equipment: 'Sprzęt / Zasób',
        inspection: 'Inspekcja / Wymóg',
        dueDate: 'Termin',
        status: 'Status',
        noEquipment: 'Brak przypisanego sprzętu i dokumentów',
        noInspections: 'Brak zarejestrowanych inspekcji',
        noData: 'Brak danych lokalizacji w bazie danych.',
      },
    },
    contractors: {
      title: 'Podwykonawcy i Serwisy',
      description: 'Zarządzaj zewnętrznymi podwykonawcami, partnerami serwisowymi i generuj bezpieczne linki do przesyłania plików.',
      addContractor: 'Dodaj podwykonawcę',
      companyName: 'Nazwa firmy',
      contactPerson: 'Osoba kontaktowa',
      email: 'E-mail',
      phone: 'Telefon',
      specialization: 'Specjalizacja',
      generateUploadLink: 'Generuj link przesyłania',
      uploadLink: 'Link do przesyłania',
      copyLink: 'Kopiuj link',
      linkCopied: 'Skopiowano link do schowka!',
    },
    kpi: {
      totalLocations: 'Wszystkie lokalizacje',
      compliantItems: 'Zgodne pozycje',
      expiringSoon: 'Wygasające wkrótce',
      overdueMissing: 'Zaległe / Brakujące',
    },
    buttons: {
      sendEmailAlert: 'Wyślij alert e-mail',
      generateComplianceReport: 'Wygeneruj raport zgodności',
      uploadPdf: 'Prześlij PDF',
    },
    statuses: {
      compliant: 'Zgodny',
      expiringSoon: 'Wygasa wkrótce',
      dueToday: 'Termin dzisiaj',
      overdue: 'Zaległy',
    },
  },
} as const;

export function getLangFromCookie(cookieValue?: string): Language {
  if (cookieValue === 'pl' || cookieValue === 'en') {
    return cookieValue;
  }
  return 'en';
}

const categoryMapPl: Record<string, string> = {
  Ventilation: 'Wentylacja',
  Refrigeration: 'Chłodnictwo',
  Gas: 'Instalacje gazowe',
  'Fire Safety': 'PPOŻ',
  'Sanitary / Pest Control': 'Sanepid / DDD',
  Electrical: 'Elektryka',
  Plumbing: 'Hydraulika',
  Other: 'Inne',
};

const statusMapPl: Record<string, string> = {
  Compliant: 'Zgodny',
  Operational: 'Zgodny',
  completed: 'Zgodny',
  Overdue: 'Zaległy',
  overdue: 'Zaległy',
  Attention: 'Wymaga uwagi',
  'Expiring Soon': 'Wygasa wkrótce',
  scheduled: 'Zaplanowany',
  'Due Today': 'Termin dzisiaj',
};

export function translateCategory(category: string | null | undefined, lang: Language): string {
  if (!category) return '';
  if (lang === 'pl') {
    return categoryMapPl[category] ?? category;
  }
  return category;
}

export function translateStatus(status: string | null | undefined, lang: Language): string {
  if (!status) return '';
  if (lang === 'pl') {
    return statusMapPl[status] ?? status;
  }
  return status;
}
