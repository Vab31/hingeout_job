"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { sendPresenceHeartbeat, trackPageView } from "@/lib/tracking";

const HEARTBEAT_INTERVAL_MS = 45_000;

export function SitePageTracker() {
  const pathname = usePathname();

  useEffect(() => {
    if (!pathname || pathname.startsWith("/dashboard")) {
      return;
    }

    // Job detail pages log their richer `job_view` via JobPageTracker.
    if (!pathname.startsWith("/jobs/")) {
      trackPageView(pathname);
    }

    // Keep live presence active while the visitor keeps the tab visible.
    const intervalId = window.setInterval(() => {
      sendPresenceHeartbeat(pathname);
    }, HEARTBEAT_INTERVAL_MS);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [pathname]);

  return null;
}
