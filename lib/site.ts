export const SITE_CONFIG = {
  name: "Hingeout",
  tagline: "Curated tech jobs and upcoming builder products.",
  description:
    "Discover curated engineering, design, and product roles across remote and hybrid teams—plus upcoming tools from Hingeout.",
  url: "https://hingeout.dev",
  waitlistMailto:
    "mailto:hello@hingeout.dev?subject=Hingeout%20Products%20Waitlist&body=Please%20add%20me%20to%20the%20Hingeout%20early%20access%20waitlist.",
  contactEmail: "hello@hingeout.dev",
  twitterHandle: "@hingeout",
} as const;

export function getCanonicalUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_CONFIG.url}${normalized === "/" ? "" : normalized}`;
}
