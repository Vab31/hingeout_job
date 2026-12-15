import type { Job } from "@/data/jobs";

export type JobCategory =
  | "Software Engineering"
  | "Embedded & Systems"
  | "Consulting & Finance"
  | "Cloud & IT"
  | "Data & AI"
  | "Product & Design";

export const JOB_CATEGORIES: ReadonlyArray<{
  name: JobCategory;
  description: string;
  accentClass: string;
}> = [
  {
    name: "Software Engineering",
    description: "Full-stack, backend, and core product engineering roles.",
    accentClass: "bg-indigo-50 text-[#4F46E5] border-indigo-200/70",
  },
  {
    name: "Embedded & Systems",
    description: "Diagnostics, automotive software, controls, and hardware systems.",
    accentClass: "bg-blue-50 text-[#2563EB] border-blue-200/70",
  },
  {
    name: "Consulting & Finance",
    description: "Advisory, assurance, audit, and enterprise strategy paths.",
    accentClass: "bg-emerald-50 text-[#16A34A] border-emerald-200/70",
  },
  {
    name: "Cloud & IT",
    description: "Infrastructure, enterprise networking, and systems reliability.",
    accentClass: "bg-sky-50 text-sky-700 border-sky-200/70",
  },
  {
    name: "Data & AI",
    description: "Applied analytics, machine learning, and data platforms.",
    accentClass: "bg-violet-50 text-violet-700 border-violet-200/70",
  },
  {
    name: "Product & Design",
    description: "Product management, UI/UX design, and research roles.",
    accentClass: "bg-amber-50 text-[#D97706] border-amber-200/70",
  },
];

export function getJobCategory(job: Job): JobCategory {
  const haystack = `${job.title} ${job.company} ${job.description}`.toLowerCase();

  if (
    haystack.includes("embedded") ||
    haystack.includes("diagnostic") ||
    haystack.includes("diesel") ||
    haystack.includes("can") ||
    haystack.includes("building automation") ||
    haystack.includes("controls") ||
    haystack.includes("testing") ||
    haystack.includes("bhel") ||
    haystack.includes("rockwell")
  ) {
    return "Embedded & Systems";
  }

  if (
    haystack.includes("assurance") ||
    haystack.includes("audit") ||
    haystack.includes("tax") ||
    haystack.includes("consulting") ||
    haystack.includes("advisory") ||
    haystack.includes("business analyst") ||
    haystack.includes("ey") ||
    haystack.includes("deloitte")
  ) {
    return "Consulting & Finance";
  }

  if (
    haystack.includes("machine learning") ||
    haystack.includes("data scientist") ||
    haystack.includes("analytics") ||
    haystack.includes("data engineer")
  ) {
    return "Data & AI";
  }

  if (
    haystack.includes("designer") ||
    haystack.includes("ux") ||
    haystack.includes("product manager")
  ) {
    return "Product & Design";
  }

  if (
    haystack.includes("networking") ||
    haystack.includes("cloud") ||
    haystack.includes("devops") ||
    haystack.includes("hpe") ||
    haystack.includes("infrastructure")
  ) {
    return "Cloud & IT";
  }

  return "Software Engineering";
}

const KNOWN_SKILLS: ReadonlyArray<{ pattern: RegExp; label: string }> = [
  { pattern: /\bgolang\b/i, label: "Golang" },
  { pattern: /\bpython\b/i, label: "Python" },
  { pattern: /\bc\+\+/i, label: "C++" },
  { pattern: /\b(?:proficient in .*?\bc\b|\bc\b,|\bc\b\/)/i, label: "C" },
  { pattern: /\bjava\b/i, label: "Java" },
  { pattern: /\btypescript\b/i, label: "TypeScript" },
  { pattern: /\bjavascript\b/i, label: "JavaScript" },
  { pattern: /\breact\b/i, label: "React" },
  { pattern: /\bnode\.?js\b/i, label: "Node.js" },
  { pattern: /\bsql\b/i, label: "SQL" },
  { pattern: /\bcan\b/i, label: "CAN Protocol" },
  { pattern: /\bdiagnostic/i, label: "Diagnostics" },
  { pattern: /\btesting\b/i, label: "Software Testing" },
  { pattern: /\bcloud\b/i, label: "Cloud Systems" },
  { pattern: /\bdistributed\b/i, label: "Distributed Systems" },
  { pattern: /\bnetworking\b/i, label: "Networking" },
  { pattern: /\bautomation\b/i, label: "Automation" },
  { pattern: /\baudit|assurance\b/i, label: "Assurance & Audit" },
  { pattern: /\badvisory|consulting\b/i, label: "Advisory" },
  { pattern: /\bproblem solving\b/i, label: "Problem Solving" },
  { pattern: /\bresearch\b/i, label: "Research" },
];

const CATEGORY_FALLBACK_SKILLS: Record<JobCategory, string[]> = {
  "Software Engineering": ["System Design", "Data Structures", "Cloud Services", "Code Quality"],
  "Embedded & Systems": ["Diagnostics", "Embedded Systems", "Testing", "Engineering Analysis"],
  "Consulting & Finance": ["Financial Analysis", "Stakeholder Advisory", "Risk & Assurance"],
  "Cloud & IT": ["Enterprise Systems", "Infrastructure", "Networking", "Reliability"],
  "Data & AI": ["Data Modeling", "Analytics", "SQL", "Statistical Reasoning"],
  "Product & Design": ["User Research", "Interaction Design", "Product Strategy"],
};

export function getJobSkills(job: Job, max = 5): string[] {
  const combined = `${job.title} ${job.description} ${job.requirements.join(" ")}`;
  const matched: string[] = [];

  for (const item of KNOWN_SKILLS) {
    if (item.pattern.test(combined) && !matched.includes(item.label)) {
      matched.push(item.label);
    }
    if (matched.length >= max) break;
  }

  if (matched.length < 3) {
    const category = getJobCategory(job);
    for (const fallback of CATEGORY_FALLBACK_SKILLS[category]) {
      if (!matched.includes(fallback)) {
        matched.push(fallback);
      }
      if (matched.length >= Math.min(max, 4)) break;
    }
  }

  return matched.slice(0, max);
}

export interface CompanyBrandMeta {
  initials: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
  tagline: string;
}

const KNOWN_COMPANIES: Record<string, CompanyBrandMeta> = {
  microsoft: {
    initials: "MS",
    bgClass: "bg-blue-50",
    textClass: "text-[#2563EB]",
    borderClass: "border-blue-200",
    tagline: "Global cloud, AI & enterprise software leader",
  },
  "rolls-royce": {
    initials: "RR",
    bgClass: "bg-indigo-50",
    textClass: "text-[#4F46E5]",
    borderClass: "border-indigo-200",
    tagline: "Power systems, propulsion & engineering diagnostics",
  },
  ey: {
    initials: "EY",
    bgClass: "bg-amber-50",
    textClass: "text-[#B45309]",
    borderClass: "border-amber-200",
    tagline: "Assurance, consulting, tax & strategy services",
  },
  "johnson controls": {
    initials: "JC",
    bgClass: "bg-sky-50",
    textClass: "text-sky-700",
    borderClass: "border-sky-200",
    tagline: "Smart building technologies & industrial controls",
  },
  hpe: {
    initials: "HPE",
    bgClass: "bg-emerald-50",
    textClass: "text-[#15803D]",
    borderClass: "border-emerald-200",
    tagline: "Edge-to-cloud infrastructure & enterprise networking",
  },
  siemens: {
    initials: "SI",
    bgClass: "bg-teal-50",
    textClass: "text-teal-700",
    borderClass: "border-teal-200",
    tagline: "Industrial automation, infrastructure & enterprise software",
  },
  cornerstone: {
    initials: "CS",
    bgClass: "bg-orange-50",
    textClass: "text-orange-700",
    borderClass: "border-orange-200",
    tagline: "Workforce agility, learning & talent software",
  },
  mcafee: {
    initials: "MC",
    bgClass: "bg-rose-50",
    textClass: "text-rose-700",
    borderClass: "border-rose-200",
    tagline: "Consumer cybersecurity & cloud platform engineering",
  },
  deloitte: {
    initials: "DL",
    bgClass: "bg-lime-50",
    textClass: "text-lime-700",
    borderClass: "border-lime-200",
    tagline: "Global consulting, audit, advisory & digital services",
  },
  "bharat heavy electricals limited (bhel)": {
    initials: "BH",
    bgClass: "bg-sky-50",
    textClass: "text-sky-700",
    borderClass: "border-sky-200",
    tagline: "Maharatna PSU engineering & power systems leader",
  },
  amazon: {
    initials: "AZ",
    bgClass: "bg-amber-50",
    textClass: "text-amber-700",
    borderClass: "border-amber-200",
    tagline: "Global cloud, e-commerce & distributed systems",
  },
  cognizant: {
    initials: "CG",
    bgClass: "bg-blue-50",
    textClass: "text-[#2563EB]",
    borderClass: "border-blue-200",
    tagline: "Digital engineering, data & enterprise IT services",
  },
  infosys: {
    initials: "IN",
    bgClass: "bg-indigo-50",
    textClass: "text-[#4F46E5]",
    borderClass: "border-indigo-200",
    tagline: "Global digital consulting & technology services",
  },
  "rockwell automation": {
    initials: "RA",
    bgClass: "bg-rose-50",
    textClass: "text-rose-700",
    borderClass: "border-rose-200",
    tagline: "Industrial automation & smart manufacturing systems",
  },
};

const PALETTE_FALLBACKS: CompanyBrandMeta[] = [
  {
    initials: "",
    bgClass: "bg-indigo-50",
    textClass: "text-[#4F46E5]",
    borderClass: "border-indigo-200",
    tagline: "Hiring team verified on HingeOut",
  },
  {
    initials: "",
    bgClass: "bg-blue-50",
    textClass: "text-[#2563EB]",
    borderClass: "border-blue-200",
    tagline: "Hiring team verified on HingeOut",
  },
  {
    initials: "",
    bgClass: "bg-slate-100",
    textClass: "text-[#0F172A]",
    borderClass: "border-slate-200",
    tagline: "Hiring team verified on HingeOut",
  },
];

function computeInitials(company: string): string {
  const words = company
    .replace(/[^a-zA-Z0-9\s-]/g, " ")
    .split(/[\s-]+/)
    .filter(Boolean);
  if (words.length === 0) return "CO";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

export function getCompanyMeta(company: string): CompanyBrandMeta {
  const key = company.trim().toLowerCase();
  const known = KNOWN_COMPANIES[key];
  if (known) return known;

  let hash = 0;
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 31 + key.charCodeAt(i)) % PALETTE_FALLBACKS.length;
  }
  const palette = PALETTE_FALLBACKS[hash];
  return {
    ...palette,
    initials: computeInitials(company),
  };
}

export function slugifySegment(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/&/g, " ")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function getCompanySlug(company: string): string {
  return slugifySegment(company);
}

export function getCategorySlug(category: JobCategory): string {
  return slugifySegment(category);
}

export function getCategoryBySlug(slug: string) {
  return JOB_CATEGORIES.find((cat) => getCategorySlug(cat.name) === slug) ?? null;
}

export interface CompanyRolesSummary {
  slug: string;
  company: string;
  activeJobs: Job[];
  closedJobs: Job[];
  allJobs: Job[];
  locations: string[];
}

export function getAllCompaniesSummary(
  jobsList: Job[],
  isExpiredFn: (job: Job) => boolean,
): CompanyRolesSummary[] {
  const map = new Map<
    string,
    {
      company: string;
      activeJobs: Job[];
      closedJobs: Job[];
      allJobs: Job[];
      locations: Set<string>;
    }
  >();

  for (const job of jobsList) {
    const slug = getCompanySlug(job.company);
    const entry = map.get(slug) ?? {
      company: job.company,
      activeJobs: [],
      closedJobs: [],
      allJobs: [],
      locations: new Set<string>(),
    };
    entry.allJobs.push(job);
    if (isExpiredFn(job)) {
      entry.closedJobs.push(job);
    } else {
      entry.activeJobs.push(job);
    }
    entry.locations.add(job.location);
    map.set(slug, entry);
  }

  return Array.from(map.entries())
    .map(([slug, entry]) => ({
      slug,
      company: entry.company,
      activeJobs: entry.activeJobs,
      closedJobs: entry.closedJobs,
      allJobs: entry.allJobs,
      locations: Array.from(entry.locations),
    }))
    .sort(
      (a, b) =>
        b.activeJobs.length - a.activeJobs.length ||
        b.allJobs.length - a.allJobs.length ||
        a.company.localeCompare(b.company),
    );
}

export function getCompanySummaryBySlug(
  jobsList: Job[],
  slug: string,
  isExpiredFn: (job: Job) => boolean,
): CompanyRolesSummary | null {
  return (
    getAllCompaniesSummary(jobsList, isExpiredFn).find((item) => item.slug === slug) ??
    null
  );
}

