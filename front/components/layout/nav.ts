import {
  LayoutDashboard, Users, FileText, ScrollText, ReceiptText, CreditCard, FileCheck2,
  History, Settings, ShieldCheck, type LucideIcon,
} from "lucide-react";

export interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
}

export const NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: "Ventes",
    items: [
      { label: "Tableau de bord", href: "/dashboard", icon: LayoutDashboard },
      { label: "Clients", href: "/clients", icon: Users },
      { label: "Devis", href: "/quotes", icon: FileText },
      { label: "Contrats", href: "/contracts", icon: ScrollText },
    ],
  },
  {
    title: "Facturation",
    items: [
      { label: "Factures", href: "/invoices", icon: ReceiptText },
      { label: "Paiements", href: "/payments", icon: CreditCard },
      { label: "Reçus", href: "/receipts", icon: FileCheck2 },
    ],
  },
  {
    title: "Compte",
    items: [
      { label: "Activité", href: "/audit-logs", icon: History },
      { label: "Paramètres", href: "/settings", icon: Settings },
    ],
  },
];

export const ADMIN_ITEM: NavItem = { label: "Administration", href: "/admin", icon: ShieldCheck };

/** Les 4 onglets de la barre du bas sur mobile (le 5ᵉ est « Plus »). */
export const TAB_ITEMS: NavItem[] = [
  { label: "Accueil", href: "/dashboard", icon: LayoutDashboard },
  { label: "Factures", href: "/invoices", icon: ReceiptText },
  { label: "Devis", href: "/quotes", icon: FileText },
  { label: "Clients", href: "/clients", icon: Users },
];

export const isActive = (pathname: string, href: string) =>
  pathname === href || pathname.startsWith(`${href}/`);
