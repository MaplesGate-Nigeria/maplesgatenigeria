"use client";

// Admin frame, Shopify-admin style (owner direction 2026-12-02): a dark navy top bar with product search and the
// account, a mist sidebar with icon nav (sub-items open under the active section, settings pinned to the bottom),
// and raised white cards on a mist canvas. The navy top bar is an admin-only exception to "footer is the only navy
// surface" (logged in docs/DECISIONS.md). Phones get the sidebar as a drawer from the top bar.
import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ComponentType, type ReactNode, type SVGProps } from "react";
import { IconMenu } from "@/components/ui/icons";
import { ROLE_LABEL, type StaffRole } from "@/lib/auth/roles";
import type { StaffUser } from "@/lib/auth/dal";
import { IconChart, IconExternal, IconFolder, IconHome, IconInbox, IconSearch, IconStore, IconTag, IconUsers } from "./icons";
import { SignOutButton } from "./SignOutButton";

type Icon = ComponentType<SVGProps<SVGSVGElement>>;
type Item = { href: string; label: string; icon: Icon; roles: StaffRole[]; exact?: boolean; sub?: { href: string; label: string; exact?: boolean }[] };

const MAIN: Item[] = [
  { href: "/admin", label: "Home", icon: IconHome, roles: ["admin", "editor"], exact: true },
  { href: "/admin/enquiries", label: "Enquiries", icon: IconInbox, roles: ["admin", "editor"] },
  { href: "/admin/analytics", label: "Analytics", icon: IconChart, roles: ["admin", "editor"] },
  {
    href: "/admin/products",
    label: "Products",
    icon: IconTag,
    roles: ["admin", "editor"],
    sub: [
      { href: "/admin/products", label: "All products", exact: true },
      { href: "/admin/products/new", label: "Add a product", exact: true },
      { href: "/admin/products/import-photos", label: "Import photos", exact: true },
    ],
  },
  { href: "/admin/categories", label: "Categories", icon: IconFolder, roles: ["admin", "editor"] },
];
const SETTINGS: Item[] = [
  { href: "/admin/shop", label: "Shop settings", icon: IconStore, roles: ["admin"] },
  { href: "/admin/users", label: "Users", icon: IconUsers, roles: ["admin"] },
];

function initials(name: string) {
  const parts = name.replace(/@.*/, "").split(/[\s._-]+/).filter(Boolean);
  return ((parts[0]?.[0] ?? "") + (parts[1]?.[0] ?? "")).toUpperCase() || "?";
}

export function AdminShell({ user, children }: { user: StaffUser; children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const match = (href: string, exact?: boolean) => (exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`));

  // Close the phone drawer on navigation and on Escape.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const link = (i: Item) => {
    const active = match(i.href, i.exact);
    const Icon = i.icon;
    return (
      <li key={i.href}>
        <Link
          href={i.href}
          onClick={() => setOpen(false)}
          aria-current={active && !i.sub ? "page" : undefined}
          className={`flex items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[14px] font-semibold transition-colors ${
            active ? "bg-white text-navy-900 shadow-bevel" : "text-navy-800 hover:bg-navy-100"
          }`}
        >
          <Icon className={`size-[18px] ${active ? "text-navy-900" : "text-navy-600"}`} />
          {i.label}
        </Link>
        {i.sub && active && (
          <ul className="mb-1 ml-[22px] mt-1 border-l border-navy-200 pl-3">
            {i.sub.map((s) => {
              const on = match(s.href, s.exact);
              return (
                <li key={s.href}>
                  <Link
                    href={s.href}
                    onClick={() => setOpen(false)}
                    aria-current={on ? "page" : undefined}
                    className={`block rounded-md px-2 py-1 text-[13px] ${on ? "font-semibold text-navy-900" : "font-medium text-navy-600 hover:text-navy-900"}`}
                  >
                    {s.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </li>
    );
  };

  const settings = SETTINGS.filter((i) => i.roles.includes(user.role));
  const sidebar = (
    <nav aria-label="Admin" className="flex h-full flex-col justify-between gap-8">
      <ul className="space-y-0.5">{MAIN.filter((i) => i.roles.includes(user.role)).map(link)}</ul>
      <div className="space-y-5">
        {settings.length > 0 && (
          <div>
            <p className="px-2.5 font-mono text-[11px] font-medium uppercase tracking-[0.12em] text-navy-600">Settings</p>
            <ul className="mt-1.5 space-y-0.5">{settings.map(link)}</ul>
          </div>
        )}
        <div className="rounded-xl bg-white p-3 shadow-card">
          <div className="flex items-center gap-2.5">
            <span aria-hidden className="grid size-8 shrink-0 place-items-center rounded-lg bg-navy-900 text-[12px] font-bold text-white">{initials(user.displayName)}</span>
            <span className="min-w-0">
              <span className="block truncate text-[13px] font-bold text-navy-900">{user.displayName}</span>
              <span className="block truncate text-[12px] text-navy-600">{ROLE_LABEL[user.role]}</span>
            </span>
          </div>
          <SignOutButton className="mt-3 w-full" />
        </div>
      </div>
    </nav>
  );

  return (
    <div className="flex min-h-dvh flex-1 flex-col bg-navy-50">
      {/* Top bar */}
      <header className="sticky top-0 z-40 flex h-14 items-center gap-3 bg-navy-950 px-3 md:px-4">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="admin-nav"
          className="grid size-9 place-items-center rounded-lg text-white hover:bg-white/10 lg:hidden"
        >
          <IconMenu className="size-5" />
          <span className="sr-only">Menu</span>
        </button>
        <Link href="/admin" className="flex shrink-0 items-center gap-2.5 rounded-lg pr-2 lg:w-[228px]">
          <span className="grid size-8 place-items-center rounded-lg bg-white shadow-bevel">
            <Image src="/brand/mark.png" alt="" width={48} height={48} className="h-auto w-5" />
          </span>
          <span className="hidden leading-none sm:block">
            <span className="block text-[15px] font-black text-white">Maplesgate</span>
            <span className="mt-0.5 block font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-navy-300">Admin</span>
          </span>
        </Link>

        <form
          role="search"
          className="mx-auto w-full max-w-[560px] min-w-0"
          onSubmit={(e) => {
            e.preventDefault();
            const q = String(new FormData(e.currentTarget).get("q") ?? "").trim();
            router.push(q ? `/admin/products?q=${encodeURIComponent(q)}` : "/admin/products");
          }}
        >
          <label className="relative block">
            <span className="sr-only">Search products</span>
            <IconSearch className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-navy-300" />
            <input
              name="q"
              type="search"
              placeholder="Search products (name or brand)"
              className="h-9 w-full rounded-lg border border-white/15 bg-white/10 pl-9 pr-3 text-[14px] text-white placeholder:text-navy-300 hover:bg-white/15 focus:border-white/40 focus:bg-white/15 focus:outline-none"
            />
          </label>
        </form>

        <div className="flex shrink-0 items-center gap-1">
          <Link href="/shop" target="_blank" className="hidden items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[13px] font-semibold text-white hover:bg-white/10 md:inline-flex">
            View shop
            <IconExternal className="size-3.5" />
          </Link>
          <span title={`${user.displayName} · ${user.email}`} className="grid size-8 place-items-center rounded-lg bg-signal text-[12px] font-bold text-white">
            {initials(user.displayName)}
          </span>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Sidebar (desktop) */}
        <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-[244px] shrink-0 overflow-y-auto px-3 py-4 lg:block">{sidebar}</aside>

        {/* Drawer (phones and tablets) */}
        {open && (
          <>
            <button type="button" aria-label="Close menu" onClick={() => setOpen(false)} className="fixed inset-0 top-14 z-30 bg-navy-950/40 lg:hidden" />
            <aside id="admin-nav" className="fixed bottom-0 left-0 top-14 z-30 w-[280px] overflow-y-auto bg-navy-50 px-3 py-4 shadow-card lg:hidden">
              {sidebar}
            </aside>
          </>
        )}

        <main id="main" className="min-w-0 flex-1 px-3 py-5 md:px-6 md:py-6">
          <div className="mx-auto w-full max-w-[1180px]">{children}</div>
        </main>
      </div>
    </div>
  );
}
