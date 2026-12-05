"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { trackPageView } from "@/lib/tracking";

export function SitePageTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname) return;
    // Job detail pages are tracked with richer metadata via JobPageTracker.
    // Skip /dashboard so viewing analytics does not inflate visitor counts.
    if (pathname.startsWith("/jobs/") || pathname.startsWith("/dashboard")) {
      return;
    }

    trackPageView(pathname);
  }, [pathname]);

  return null;
}
