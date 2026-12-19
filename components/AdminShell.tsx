"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ExternalLink,
  FolderOpen,
  LayoutGrid,
  LogOut,
  Menu,
  MessageSquare,
  PlayCircle,
  Star,
  X,
  FileText,
} from "lucide-react";
import { logout } from "@/app/actions";

const NAV = [
  { href: "/", label: "Products", icon: LayoutGrid },
  { href: "/site-content", label: "Site Content", icon: FileText },
  { href: "/categories", label: "Collections", icon: FolderOpen },
  { href: "/curated-favorites", label: "Curated Favourites", icon: Star },
  { href: "/feedback", label: "Customer Reviews", icon: MessageSquare },
  { href: "/videos", label: "Reels & Videos", icon: PlayCircle },
];

const STOREFRONT_URL = process.env.NEXT_PUBLIC_STOREFRONT_URL || "https://www.shreeyamhandicraft.com";

type AdminShellProps = {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  backHref?: string;
  backLabel?: string;
  children: React.ReactNode;
};

function Brand() {
  return (
    <Link href="/" className="flex items-center gap-3">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/mandala-seal.webp"
        alt=""
        width={44}
        height={44}
        className="h-11 w-11 rounded-full border border-ink/10 object-cover"
      />
      <span className="flex flex-col">
        <span className="font-display text-[1.5rem] font-semibold leading-none tracking-[0.015em] text-ink">
          SHREEYAM
        </span>
        <span className="text-[0.58rem] font-bold uppercase tracking-[0.2em] text-ink/55">
          Store Admin
        </span>
      </span>
    </Link>
  );
}

function NavLinks({ pathname, onNavigate }: { pathname: string; onNavigate?: () => void }) {
  return (
    <nav className="flex flex-1 flex-col gap-1" aria-label="Admin navigation">
      {NAV.map((item) => {
        const active = item.href === "/" ? pathname === "/" || pathname.startsWith("/products") : pathname.startsWith(item.href);
        const Icon = item.icon;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={`flex min-h-11 items-center gap-3 px-3 text-[0.9rem] font-semibold transition-colors ${
              active
                ? "bg-ink text-cream"
                : "text-ink/70 hover:bg-sand/70 hover:text-ink"
            }`}
          >
            <Icon className="h-[18px] w-[18px] shrink-0" />
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function SidebarFooter() {
  return (
    <div className="space-y-2 border-t border-ink/10 pt-4">
      <a
        href={STOREFRONT_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="flex min-h-11 items-center gap-3 px-3 text-[0.88rem] font-semibold text-ink/70 transition-colors hover:bg-sand/70 hover:text-ink"
      >
        <ExternalLink className="h-[18px] w-[18px]" />
        View storefront
      </a>
      <form action={logout}>
        <button
          type="submit"
          className="flex min-h-11 w-full items-center gap-3 px-3 text-left text-[0.88rem] font-semibold text-terracotta transition-colors hover:bg-terracotta/10"
        >
          <LogOut className="h-[18px] w-[18px]" />
          Log out
        </button>
      </form>
    </div>
  );
}

export default function AdminShell({ title, subtitle, actions, backHref, backLabel, children }: AdminShellProps) {
  const pathname = usePathname() || "/";
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  return (
    <div className="min-h-screen bg-cream text-ink lg:flex">
      <a
        href="#admin-main"
        className="sr-only z-[70] bg-ink px-4 py-3 text-sm font-bold text-cream focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to content
      </a>

      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col border-r border-ink/10 bg-cream-soft px-4 py-5 lg:flex">
        <Brand />
        <div className="mt-8 flex flex-1 flex-col">
          <p className="mb-2 px-3 text-[0.6rem] font-bold uppercase tracking-[0.18em] text-ink/45">
            Manage store
          </p>
          <NavLinks pathname={pathname} />
        </div>
        <SidebarFooter />
      </aside>

      {/* Mobile top bar */}
      <div className="lg:hidden">
        <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-ink/10 bg-cream-soft px-4">
          <Brand />
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            className="grid h-11 w-11 place-items-center border border-ink/15 text-ink transition-colors hover:bg-sand"
            aria-label="Open admin menu"
          >
            <Menu className="h-5 w-5" />
          </button>
        </header>

        {mobileOpen && (
          <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
            <button
              type="button"
              className="absolute inset-0 bg-ink/55"
              aria-label="Close menu"
              onClick={() => setMobileOpen(false)}
            />
            <div className="drawer-enter absolute inset-y-0 right-0 flex w-[min(88vw,20rem)] flex-col bg-cream-soft p-4 shadow-2xl">
              <div className="flex items-center justify-between">
                <Brand />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="grid h-11 w-11 place-items-center border border-ink/15 text-ink hover:bg-sand"
                  aria-label="Close admin menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="mt-6 flex flex-1 flex-col">
                <NavLinks pathname={pathname} onNavigate={() => setMobileOpen(false)} />
              </div>
              <SidebarFooter />
            </div>
          </div>
        )}
      </div>

      {/* Main column */}
      <div className="min-w-0 flex-1 lg:pl-64">
        <header className="sticky top-0 z-30 hidden border-b border-ink/10 bg-cream/95 lg:block">
          <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-4 px-6 py-5 xl:px-8">
            <div className="min-w-0">
              {backHref && (
                <Link
                  href={backHref}
                  className="mb-1.5 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.14em] text-ink/55 transition-colors hover:text-terracotta"
                >
                  ← {backLabel || "Back"}
                </Link>
              )}
              <h1 className="font-display text-[2rem] leading-none sm:text-[2.35rem]">{title}</h1>
              {subtitle && <p className="mt-1.5 max-w-2xl text-sm text-ink/60">{subtitle}</p>}
            </div>
            {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
          </div>
        </header>

        <div className="mx-auto max-w-[1400px] px-4 pb-24 pt-5 sm:px-6 lg:px-6 lg:pb-12 lg:pt-7 xl:px-8">
          {/* Mobile page heading */}
          <div className="mb-5 lg:hidden">
            {backHref && (
              <Link
                href={backHref}
                className="mb-2 inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.14em] text-ink/55"
              >
                ← {backLabel || "Back"}
              </Link>
            )}
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h1 className="font-display text-[2rem] leading-none">{title}</h1>
                {subtitle && <p className="mt-1.5 text-sm text-ink/60">{subtitle}</p>}
              </div>
              {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
            </div>
          </div>

          <main id="admin-main">{children}</main>
        </div>
      </div>
    </div>
  );
}
