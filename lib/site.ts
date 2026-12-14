export const SITE_CONFIG = {
  name: "Hingeout",
  tagline: "Curated jobs, internships & early-career opportunities.",
  description:
    "Discover verified off-campus jobs, internships, and early-career opportunities across engineering, analytics, and product—updated regularly on Hingeout.",
  url: "https://hingeout.dev",
  waitlistMailto:
    "mailto:dharanastudy@gmail.com?subject=Hingeout%20Job%20Alerts&body=Please%20add%20me%20to%20Hingeout%20job%20and%20internship%20alerts.",
  contactEmail: "dharanastudy@gmail.com",
  twitterHandle: "@hingeout",
  whatsappChannelUrl: "https://whatsapp.com/channel/0029Vb6bFq83gvWTuAgF7t2O",
  socials: {
    x: "https://x.com/hingeout",
    github: "https://github.com/hingeout",
    linkedin: "https://www.linkedin.com/company/hingeout",
    whatsapp: "https://whatsapp.com/channel/0029Vb6bFq83gvWTuAgF7t2O",
  },
} as const;

export function getCanonicalUrl(path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${SITE_CONFIG.url}${normalized === "/" ? "" : normalized}`;
}
