"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AdminLogoutButton } from "@/components/admin/AdminLogoutButton";

const NAV_GROUPS = [
  {
    label: "Ops",
    items: [
      { href: "/admin", label: "Dashboard", exact: true },
      { href: "/admin/orders", label: "Commandes" },
      { href: "/admin/reservations", label: "Réservations" },
    ],
  },
  {
    label: "Catalogue",
    items: [
      { href: "/admin/products", label: "Produits" },
      { href: "/admin/categories", label: "Catégories" },
      { href: "/admin/addons", label: "Options" },
      { href: "/admin/discounts", label: "Promos" },
    ],
  },
  {
    label: "Personnes",
    items: [
      { href: "/admin/customers", label: "Clients" },
      { href: "/admin/users", label: "Utilisateurs" },
      { href: "/admin/roles", label: "Rôles" },
    ],
  },
  {
    label: "Restaurant",
    items: [
      { href: "/admin/restaurants", label: "Restaurants" },
      { href: "/admin/delivery", label: "Livraison" },
      { href: "/admin/opening-hours", label: "Horaires" },
      { href: "/admin/payments", label: "Paiements" },
    ],
  },
  {
    label: "Système",
    items: [
      { href: "/admin/analytics", label: "Analytics" },
      { href: "/admin/audit", label: "Audit" },
      { href: "/admin/settings", label: "Réglages" },
      { href: "/admin/profile", label: "Profil" },
    ],
  },
] as const;

const MOBILE_TABS = [
  { href: "/admin", label: "Home", exact: true },
  { href: "/admin/orders", label: "Cmd" },
  { href: "/admin/reservations", label: "Résa" },
  { href: "/admin/products", label: "Menu" },
  { href: "/admin/analytics", label: "Stats" },
] as const;

type Props = {
  children: React.ReactNode;
  adminName: string;
  adminEmail: string;
};

function isActive(pathname: string, href: string, exact?: boolean) {
  if (exact) return pathname === href;
  return pathname === href || pathname.startsWith(`${href}/`);
}

function pageTitle(pathname: string) {
  if (pathname === "/admin") return "Dashboard";
  for (const group of NAV_GROUPS) {
    for (const item of group.items) {
      if (item.href === "/admin") continue;
      if (isActive(pathname, item.href)) return item.label;
    }
  }
  return "Admin";
}

export function AdminShell({ children, adminName, adminEmail }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const title = useMemo(() => pageTitle(pathname), [pathname]);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  const nav = (
    <nav className="admin-shell-nav flex flex-1 flex-col gap-4 overflow-y-auto overscroll-contain p-3">
      {NAV_GROUPS.map((group) => (
        <div key={group.label}>
          <p className="mb-1.5 px-3 text-[0.58rem] uppercase tracking-[0.18em] text-[#7d7466]">
            {group.label}
          </p>
          <div className="flex flex-col gap-0.5">
            {group.items.map((item) => {
              const active = isActive(
                pathname,
                item.href,
                "exact" in item && item.exact,
              );
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`rounded-md px-3 py-2.5 text-[0.8rem] tracking-wide transition-colors ${
                    active
                      ? "bg-[#c4a35a]/15 text-[#e0c878]"
                      : "text-[#c4bbaa] hover:bg-white/5 hover:text-[#f0e6c8]"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  const accountBlock = (
    <div className="border-t border-[#c4a35a]/20 p-4 text-xs text-[#a89f8e]">
      <p className="truncate text-[#f0e6c8]">{adminName}</p>
      <p className="truncate">{adminEmail}</p>
      <AdminLogoutButton variant="link" className="mt-3 text-sm" />
    </div>
  );

  return (
    <div className="admin-shell min-h-dvh bg-[#0a0908] text-[#f7f2e8]">
      <div className="flex min-h-dvh">
        <aside className="hidden w-60 shrink-0 flex-col border-r border-[#c4a35a]/20 bg-[#12100e] lg:flex">
          <div className="border-b border-[#c4a35a]/20 px-4 py-5">
            <p className="font-[family-name:var(--font-display)] text-xl text-[#e0c878]">
              Sushi D&apos;or
            </p>
            <p className="mt-1 text-[0.65rem] uppercase tracking-[0.16em] text-[#a89f8e]">
              Back-office
            </p>
          </div>
          {nav}
          {accountBlock}
        </aside>

        <div className="flex min-w-0 flex-1 flex-col">
          <header className="admin-shell-header sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-[#c4a35a]/20 bg-[#0a0908]/95 px-3 py-2.5 backdrop-blur sm:px-4 lg:px-6">
            <div className="flex min-w-0 items-center gap-2.5">
              <button
                type="button"
                className="admin-shell-menu-btn lg:hidden"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                aria-controls="admin-mobile-drawer"
                aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
              >
                <span className={`admin-shell-menu-btn__bars ${open ? "is-open" : ""}`} aria-hidden>
                  <i />
                  <i />
                  <i />
                </span>
              </button>
              <div className="min-w-0">
                <p className="truncate font-[family-name:var(--font-display)] text-lg leading-tight text-[#f0e6c8] lg:hidden">
                  {title}
                </p>
                <p className="hidden text-sm text-[#c4bbaa] lg:block">
                  Gestion du restaurant
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2 sm:gap-3">
              <Link
                href="/"
                className="hidden text-[0.65rem] uppercase tracking-[0.14em] text-[#c4a35a] sm:inline"
                target="_blank"
              >
                Voir le site
              </Link>
              <AdminLogoutButton className="hidden sm:inline-flex" />
            </div>
          </header>

          <div
            id="admin-mobile-drawer"
            className={`admin-shell-drawer lg:hidden ${open ? "is-open" : ""}`}
            aria-hidden={!open}
          >
            <button
              type="button"
              className="admin-shell-drawer__backdrop"
              aria-label="Fermer"
              tabIndex={open ? 0 : -1}
              onClick={() => setOpen(false)}
            />
            <aside className="admin-shell-drawer__panel">
              <div className="border-b border-[#c4a35a]/20 px-4 py-4">
                <p className="font-[family-name:var(--font-display)] text-xl text-[#e0c878]">
                  Sushi D&apos;or
                </p>
                <p className="mt-1 text-[0.65rem] uppercase tracking-[0.16em] text-[#a89f8e]">
                  Back-office
                </p>
              </div>
              {nav}
              {accountBlock}
            </aside>
          </div>

          <main className="admin-shell-main flex-1 px-3 py-5 sm:px-6 sm:py-6 lg:px-8">
            {children}
          </main>

          <nav className="admin-shell-tabs lg:hidden" aria-label="Raccourcis">
            {MOBILE_TABS.map((tab) => {
              const active = isActive(
                pathname,
                tab.href,
                "exact" in tab && tab.exact,
              );
              return (
                <Link
                  key={tab.href}
                  href={tab.href}
                  className={`admin-shell-tabs__item ${active ? "is-active" : ""}`}
                >
                  <span>{tab.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>
      </div>
    </div>
  );
}
