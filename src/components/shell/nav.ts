export type NavIconName =
  | "dashboard"
  | "locations"
  | "equipment"
  | "documents"
  | "maintenance"
  | "contractors"
  | "billing";

export type NavItem = {
  href: string;
  label: string;
  icon: NavIconName;
};

export const navItems: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: "dashboard" },
  { href: "/locations", label: "Locations", icon: "locations" },
  { href: "/equipment", label: "Equipment & Tasks", icon: "equipment" },
  { href: "/documents", label: "Documents", icon: "documents" },
  { href: "/maintenance", label: "Maintenance Schedule", icon: "maintenance" },
  { href: "/contractors", label: "Contractors", icon: "contractors" },
  { href: "/billing", label: "Billing & Plan", icon: "billing" },
];
