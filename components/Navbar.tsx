"use client";

import { Menu, User, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { AUTH_CHANGE_EVENT } from "@/components/AuthForm";
import { buttonStyles } from "@/components/ui/Button";

const POPOVER_ID = "mobile-nav-popover";

const subscribeNoop = () => () => {};
const getPopoverSupport = () =>
  typeof HTMLElement !== "undefined" &&
  Object.prototype.hasOwnProperty.call(HTMLElement.prototype, "popover");
const getPopoverServerSnapshot = () => true;

interface NavLinkItem {
  label: string;
  href: string;
  match: (pathname: string, typeParam: string | null) => boolean;
}

const NAV_LINKS: NavLinkItem[] = [
  {
    label: "Explore Jobs",
    href: "/jobs",
    match: (pathname, typeParam) =>
      (pathname === "/jobs" && typeParam !== "Internship") ||
      pathname.startsWith("/jobs/"),
  },
  {
    label: "Internships",
    href: "/jobs?type=Internship",
    match: (pathname, typeParam) =>
      pathname === "/jobs" && typeParam === "Internship",
  },
  {
    label: "Career Resources",
    href: "/resources",
    match: (pathname) => pathname.startsWith("/resources"),
  },
  {
    label: "About",
    href: "/about",
    match: (pathname) => pathname.startsWith("/about"),
  },
];

function NavBrand() {
  return (
    <Link
      href="/"
      className="flex shrink-0 items-center gap-2.5 rounded-lg py-1 text-base font-bold tracking-tight text-[#0F172A] transition hover:opacity-90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5]"
    >
      <Image
        src="/images/hingeout-logo.svg"
        alt=""
        width={30}
        height={30}
        unoptimized
        className="h-7.5 w-7.5 rounded-lg"
      />
      <span>HingeOut</span>
    </Link>
  );
}

function NavbarContent() {
  const pathname = usePathname() || "/";
  const searchParams = useSearchParams();
  const typeParam = searchParams.get("type");
  const mobilePopoverRef = useRef<HTMLDivElement>(null);
  const [signedInName, setSignedInName] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const loadMe = async () => {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (!res.ok) return;
        const payload = (await res.json()) as {
          user?: { name?: string } | null;
        };
        if (active) {
          setSignedInName(payload.user?.name ?? null);
        }
      } catch {
        // Ignore transient errors
      }
    };

    void loadMe();
    const onAuthChanged = () => {
      void loadMe();
    };
    window.addEventListener(AUTH_CHANGE_EVENT, onAuthChanged);
    return () => {
      active = false;
      window.removeEventListener(AUTH_CHANGE_EVENT, onAuthChanged);
    };
  }, []);

  const firstName = signedInName ? signedInName.split(/\s+/)[0] : null;

  const supportsPopover = useSyncExternalStore(
    subscribeNoop,
    getPopoverSupport,
    getPopoverServerSnapshot,
  );

  const closeMobileMenu = () => {
    const el = mobilePopoverRef.current as
      | (HTMLDivElement & { hidePopover?: () => void })
      | null;
    if (!el) return;
    if (typeof el.hidePopover === "function" && el.matches(":popover-open")) {
      el.hidePopover();
    } else {
      el.hidden = true;
    }
  };

  const toggleFallbackMenu = () => {
    const el = mobilePopoverRef.current;
    if (!el) return;
    el.hidden = !el.hidden;
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <NavBrand />

        <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
          {NAV_LINKS.map((item) => {
            const active = item.match(pathname, typeParam);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative rounded-lg px-3.5 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5] ${
                  active
                    ? "bg-indigo-50/80 text-[#4F46E5] font-semibold"
                    : "text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]"
                }`}
              >
                {item.label}
                {active ? (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-3.5 bottom-0.5 h-0.5 rounded-full bg-[#4F46E5]"
                  />
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2.5 md:flex">
          {firstName ? (
            <Link
              href="/account"
              aria-current={pathname.startsWith("/account") ? "page" : undefined}
              className={buttonStyles({ variant: "softPrimary", size: "sm" })}
            >
              <User aria-hidden="true" className="h-3.5 w-3.5" />
              <span>{firstName}</span>
            </Link>
          ) : (
            <Link
              href="/login"
              aria-current={pathname.startsWith("/login") ? "page" : undefined}
              className={buttonStyles({ variant: "ghost", size: "sm" })}
            >
              Sign In
            </Link>
          )}
          <Link
            href={firstName ? "/jobs" : "/login?mode=register"}
            className={buttonStyles({ variant: "primary", size: "sm" })}
          >
            {firstName ? "Explore Jobs" : "Get Started"}
          </Link>
        </div>

        <button
          type="button"
          aria-label="Open navigation menu"
          aria-controls={POPOVER_ID}
          popoverTarget={supportsPopover ? POPOVER_ID : undefined}
          popoverTargetAction={supportsPopover ? "toggle" : undefined}
          onClick={supportsPopover ? undefined : toggleFallbackMenu}
          className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#E2E8F0] bg-white text-[#0F172A] transition hover:bg-[#F8FAFC] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5] md:hidden"
        >
          <Menu aria-hidden="true" className="h-5 w-5" />
        </button>
      </div>

      <div
        ref={mobilePopoverRef}
        id={POPOVER_ID}
        popover={supportsPopover ? "auto" : undefined}
        hidden={supportsPopover ? undefined : true}
        className="fixed inset-x-0 top-16 z-50 m-0 w-full border-b border-[#E2E8F0] bg-white px-4 pt-3 pb-5 text-[#0F172A] shadow-lg md:hidden"
      >
        <div className="mb-3 flex items-center justify-between border-b border-[#F1F5F9] pb-2.5">
          <span className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
            Navigation
          </span>
          <button
            type="button"
            aria-label="Close navigation menu"
            onClick={closeMobileMenu}
            className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:text-[#0F172A]"
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </div>

        <nav aria-label="Mobile" className="flex flex-col gap-1">
          {NAV_LINKS.map((item) => {
            const active = item.match(pathname, typeParam);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={closeMobileMenu}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-11 items-center rounded-xl px-3.5 text-base font-medium transition ${
                  active
                    ? "bg-indigo-50 text-[#4F46E5] font-semibold"
                    : "text-[#0F172A] hover:bg-[#F8FAFC]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="mt-4 grid grid-cols-2 gap-2.5 border-t border-[#F1F5F9] pt-4">
          <Link
            href={firstName ? "/account" : "/login"}
            onClick={closeMobileMenu}
            className={buttonStyles({ variant: "outline", size: "md", fullWidth: true })}
          >
            {firstName ? firstName : "Sign In"}
          </Link>
          <Link
            href={firstName ? "/jobs" : "/login?mode=register"}
            onClick={closeMobileMenu}
            className={buttonStyles({ variant: "primary", size: "md", fullWidth: true })}
          >
            {firstName ? "Explore Jobs" : "Get Started"}
          </Link>
        </div>
      </div>
    </header>
  );
}

export function Navbar() {
  return (
    <Suspense
      fallback={
        <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/95">
          <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
            <NavBrand />
          </div>
        </header>
      }
    >
      <NavbarContent />
    </Suspense>
  );
}
