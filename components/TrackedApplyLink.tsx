"use client";

import type { ReactNode } from "react";
import { trackJobEvent } from "@/lib/tracking";

interface TrackedApplyLinkProps {
  slug: string;
  href: string;
  label: string;
  className?: string;
  children: ReactNode;
}

export function TrackedApplyLink({
  slug,
  href,
  label,
  className,
  children,
}: TrackedApplyLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={() =>
        trackJobEvent({
          event: "job_apply_click",
          slug,
          label,
          targetUrl: href,
        })
      }
      className={className}
    >
      {children}
    </a>
  );
}
