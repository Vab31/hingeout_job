export const SITE_CONFIG = {
  name: "Hingeout",
  tagline: "Weekly ranked AI builds & early-career tech jobs.",
  description:
    "Discover and showcase the best things students and builders create with AI—ranked weekly, paired with curated early-career tech jobs.",
  url: "https://hingeout.dev",
  waitlistMailto:
    "mailto:dharanastudy@gmail.com?subject=Hingeout%20Products%20Waitlist&body=Please%20add%20me%20to%20the%20Hingeout%20early%20access%20waitlist.",
  contactEmail: "dharanastudy@gmail.com",
  twitterHandle: "@hingeout",
  socials: {
    x: "https://x.com/hingeout",
    github: "https://github.com/hingeout",
    linkedin: "https://www.linkedin.com/company/hingeout",
  },
} as const;

export function getCanonicalUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_CONFIG.url}${normalized === "/" ? "" : normalized}`;
}
