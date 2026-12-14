import type { JobCategory } from "@/lib/jobs-meta";

export type NewsletterFieldKey =
  | "tech"
  | "finance"
  | "non_tech"
  | "product_design";

export type NewsletterRolePreference = "both" | "internship" | "full_time";

export interface NewsletterFieldOption {
  key: NewsletterFieldKey;
  label: string;
  shortLabel: string;
  hint: string;
}

export const NEWSLETTER_FIELD_OPTIONS: ReadonlyArray<NewsletterFieldOption> = [
  {
    key: "tech",
    label: "Tech & Engineering",
    shortLabel: "Tech",
    hint: "Software, Embedded, Cloud & IT, Data & AI",
  },
  {
    key: "finance",
    label: "Finance & Consulting",
    shortLabel: "Finance",
    hint: "Analyst, Audit, Assurance, Strategy",
  },
  {
    key: "non_tech",
    label: "Non-Tech & Business",
    shortLabel: "Non-Tech",
    hint: "Operations, Sales Processing, Management, HR",
  },
  {
    key: "product_design",
    label: "Product & Design",
    shortLabel: "Product & Design",
    hint: "Product Management, UI/UX, Research",
  },
];

export const NEWSLETTER_FIELD_MAP: Record<
  NewsletterFieldKey,
  NewsletterFieldOption
> = {
  tech: NEWSLETTER_FIELD_OPTIONS[0],
  finance: NEWSLETTER_FIELD_OPTIONS[1],
  non_tech: NEWSLETTER_FIELD_OPTIONS[2],
  product_design: NEWSLETTER_FIELD_OPTIONS[3],
};

export const VALID_NEWSLETTER_FIELDS = new Set<NewsletterFieldKey>(
  NEWSLETTER_FIELD_OPTIONS.map((item) => item.key),
);

export const NEWSLETTER_ROLE_OPTIONS: ReadonlyArray<{
  key: NewsletterRolePreference;
  label: string;
}> = [
  { key: "both", label: "Internships & Full-time" },
  { key: "internship", label: "Internships only" },
  { key: "full_time", label: "Full-time / Freshers" },
];

export const VALID_ROLE_PREFERENCES = new Set<NewsletterRolePreference>(
  NEWSLETTER_ROLE_OPTIONS.map((item) => item.key),
);

export function parseNewsletterFields(raw: unknown): NewsletterFieldKey[] {
  if (!Array.isArray(raw)) return [];
  const fields: NewsletterFieldKey[] = [];
  for (const item of raw) {
    if (
      typeof item === "string" &&
      VALID_NEWSLETTER_FIELDS.has(item as NewsletterFieldKey) &&
      !fields.includes(item as NewsletterFieldKey)
    ) {
      fields.push(item as NewsletterFieldKey);
    }
  }
  return fields;
}

export function parseRolePreference(raw: unknown): NewsletterRolePreference {
  if (
    typeof raw === "string" &&
    VALID_ROLE_PREFERENCES.has(raw as NewsletterRolePreference)
  ) {
    return raw as NewsletterRolePreference;
  }
  return "both";
}

/**
 * Picks the best default newsletter field based on the job the student is viewing.
 */
export function getDefaultNewsletterField(
  category: JobCategory,
  jobTitle = "",
): NewsletterFieldKey {
  const titleLower = jobTitle.toLowerCase();

  if (
    titleLower.includes("financial") ||
    titleLower.includes("audit") ||
    titleLower.includes("tax") ||
    titleLower.includes("consulting")
  ) {
    return "finance";
  }

  if (
    titleLower.includes("sales processing") ||
    titleLower.includes("content management") ||
    titleLower.includes("operations") ||
    titleLower.includes("marketing") ||
    titleLower.includes("hr")
  ) {
    return "non_tech";
  }

  switch (category) {
    case "Consulting & Finance":
      return "finance";
    case "Product & Design":
      return "product_design";
    case "Software Engineering":
    case "Embedded & Systems":
    case "Cloud & IT":
    case "Data & AI":
    default:
      return "tech";
  }
}
