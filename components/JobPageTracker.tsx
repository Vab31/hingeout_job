"use client";

import { useEffect } from "react";
import { trackJobEvent } from "@/lib/tracking";

interface JobPageTrackerProps {
  slug: string;
}

export function JobPageTracker({ slug }: JobPageTrackerProps) {
  useEffect(() => {
    trackJobEvent({ event: "job_view", slug });
  }, [slug]);

  return null;
}
