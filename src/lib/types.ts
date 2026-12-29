export type ComplianceStatus = "compliant" | "expiring" | "due_today" | "overdue";

export type Organization = {
  id: string;
  name: string;
};

export type UserProfile = {
  id: string;
  name: string;
  role: string;
  initials: string;
};

export type DashboardKpis = {
  totalLocations: number;
  compliantPercent: number;
  expiringSoon: number;
  overdueOrMissing: number;
};

/** A compliance task that will later map to a Supabase row plus an attached document. */
export type ComplianceAction = {
  id: string;
  locationId: string;
  locationName: string;
  requirement: string;
  vendorName: string;
  dueDate: string;
  status: ComplianceStatus;
};

export type DashboardData = {
  organization: Organization;
  user: UserProfile;
  kpis: DashboardKpis;
  urgentActions: ComplianceAction[];
};
