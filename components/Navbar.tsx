"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X } from "lucide-react";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/jobs", label: "Jobs" },
  { href: "/#products", label: "Products" },
];

const emptySubscribe = () => () => {};

export function Navbar() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const popoverRef = useRef<HTMLDivElement>(null);
  const supportsPopover = useSyncExternalStore(
    emptySubscribe,
    () => Object.hasOwn(HTMLElement.prototype, "popover"),
    () => true
  );

  useEffect(() => {
    const el = popoverRef.current;
    if (!el || !supportsPopover) return;

    const handleToggle = (event: Event) => {
      const toggleEvent = event as ToggleEvent;
      setMobileOpen(toggleEvent.newState === "open");
    };

    el.addEventListener("toggle", handleToggle);
    return () => el.removeEventListener("toggle", handleToggle);
  }, [supportsPopover]);

  useEffect(() => {
    const el = popoverRef.current as (HTMLDivElement & { hidePopover?: () => void }) | null;
    if (el && supportsPopover && el.matches(":popover-open")) {
      el.hidePopover?.();
    }
  }, [pathname, supportsPopover]);

  const closeMobileMenu = () => {
    const el = popoverRef.current as (HTMLDivElement & { hidePopover?: () => void }) | null;
    if (el && supportsPopover && el.matches(":popover-open")) {
      el.hidePopover?.();
    }
    setMobileOpen(false);
  };

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    if (href === "/jobs") return pathname === "/jobs" || pathname.startsWith("/jobs/");
    return false;
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800/80 bg-[#07090d]/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 rounded-lg py-1 text-base font-semibold tracking-tight text-slate-100 transition-colors hover:text-sky-300"
        >
          <Image
            src="/images/hingeout-logo.svg"
            alt=""
            width={28}
            height={28}
            priority
            className="h-7 w-7 rounded-md"
          />
          <span>Hingeout</span>
        </Link>

        <nav aria-label="Primary" className="flex items-center gap-2">
          <ul className="hidden items-center gap-1 md:flex">
            {navLinks.map((link) => {
              const active = isActive(link.href);
              return (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    aria-current={active ? "page" : undefined}
                    className={`relative inline-flex min-h-10 items-center rounded-lg px-3.5 py-2 text-sm font-medium transition-colors ${
                      active
                        ? "bg-slate-800/80 text-sky-300 underline decoration-sky-400 decoration-2 underline-offset-8"
                        : "text-slate-300 hover:bg-slate-800/50 hover:text-slate-100"
                    }`}
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <Link
            href="/#waitlist"
            className="hidden min-h-10 items-center rounded-lg border border-sky-400/35 bg-sky-500/10 px-3.5 py-2 text-sm font-medium text-sky-300 transition-colors hover:border-sky-400/60 hover:bg-sky-500/20 md:inline-flex"
          >
            Join waitlist
          </Link>

          <button
            type="button"
            popoverTarget={supportsPopover ? "mobile-nav-popover" : undefined}
            popoverTargetAction={supportsPopover ? "toggle" : undefined}
            aria-controls="mobile-nav-popover"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close navigation menu" : "Open navigation menu"}
            onClick={
              supportsPopover ? undefined : () => setMobileOpen((prev) => !prev)
            }
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-slate-800 bg-slate-900/90 text-slate-200 transition-colors hover:border-slate-700 hover:text-white md:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>

          <div
            ref={popoverRef}
            id="mobile-nav-popover"
            popover={supportsPopover ? "auto" : undefined}
            hidden={!supportsPopover && !mobileOpen}
            className={
              supportsPopover
                ? "fixed inset-x-4 top-[4.5rem] m-0 w-auto rounded-2xl border border-slate-800 bg-[#0e131b] p-3 text-slate-100 shadow-2xl md:hidden"
                : "fixed inset-x-4 top-[4.5rem] z-50 rounded-2xl border border-slate-800 bg-[#0e131b] p-3 text-slate-100 shadow-2xl md:hidden"
            }
          >
            <ul className="flex flex-col gap-1">
              {navLinks.map((link) => {
                const active = isActive(link.href);
                return (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={closeMobileMenu}
                      aria-current={active ? "page" : undefined}
                      className={`flex min-h-11 items-center justify-between rounded-xl px-4 py-2.5 text-sm font-medium transition-colors ${
                        active
                          ? "bg-slate-800 text-sky-300 underline decoration-sky-400 decoration-2 underline-offset-4"
                          : "text-slate-200 hover:bg-slate-800/60"
                      }`}
                    >
                      <span>{link.label}</span>
                      {active ? (
                        <span className="text-xs text-sky-400">Current</span>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
              <li className="pt-1">
                <Link
                  href="/#waitlist"
                  onClick={closeMobileMenu}
                  className="flex min-h-11 items-center justify-center rounded-xl border border-sky-400/35 bg-sky-500/15 px-4 py-2.5 text-sm font-semibold text-sky-300 transition-colors hover:bg-sky-500/25"
                >
                  Join the waitlist
                </Link>
              </li>
            </ul>
          </div>
        </nav>
      </div>
    </header>
  );
}
