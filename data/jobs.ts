export type WorkMode = "Remote" | "Hybrid" | "On-site";

export type JobType = "Full-time" | "Contract" | "Part-time" | "Internship";

export type JobLevel =
  | "Fresher"
  | "Junior"
  | "Mid-level"
  | "Senior"
  | "Staff"
  | "Lead"
  | "Founding";

export interface Job {
  slug: string;
  title: string;
  company: string;
  location: string;
  workMode: WorkMode;
  type: JobType;
  level: JobLevel;
  salary?: string;
  description: string;
  requirements: string[];
  applyUrl: string;
  applyLinks?: Array<{ label: string; url: string }>;
  postedAt: string; // ISO date string: YYYY-MM-DD
  expiresAt?: string; // Optional ISO date string: YYYY-MM-DD
}

/**
 * Add a new job by appending one object to this array.
 * Pages, sitemap, JSON-LD, and Open Graph images update automatically at build time.
 */
export const jobs: Job[] = [
  {
    slug: "infosys-systems-engineer-2027-batch-pan-india",
    title: "Systems Engineer (SE) | 2027 Batch",
    company: "Infosys",
    location: "Pan India",
    workMode: "On-site",
    type: "Full-time",
    level: "Fresher",
    salary: "₹4 – 7 LPA",
    description:
      "Infosys Mega Off-Campus Drive 2027 is inviting campus registrations for the Systems Engineer (SE) role across Pan India for 2027 batch freshers (BE/BTech/ME/MTech/MCA/MSc with 60% throughout). Note: Submit the official Infosys campus registration form and also inform your college TPO.",
    requirements: [
      "Eligibility: BE / BTech / ME / MTech / MCA / MSc (2027 batch)",
      "Academic Criteria: 60% throughout",
      "Experience: Freshers",
      "Compensation: ₹4 to 7 LPA",
      "Location: Pan India",
      "Important Note: Campus registration link — also inform your college Training & Placement Office (TPO)",
    ],
    applyUrl: "https://surveys.infosysapps.com/r/a/SEcampusregistration2027batch",
    postedAt: "2026-12-16",
  },
  {
    slug: "amazon-software-development-engineer-intern-india",
    title: "Software Development Engineer Intern",
    company: "Amazon",
    location: "Bengaluru / Hyderabad / New Delhi / Pune / Chennai, India",
    workMode: "On-site",
    type: "Internship",
    level: "Fresher",
    description:
      "Amazon is inviting applications from fresh Bachelor's and Master's degree students for the Software Development Engineer (SDE) Intern role across Bengaluru, Hyderabad, New Delhi, Pune, and Chennai, India. Work with engineering teams on large-scale distributed systems and customer-facing products.",
    requirements: [
      "Qualification: Bachelor's / Master's Degree",
      "Experience: Freshers",
      "Locations: Bengaluru, Hyderabad, New Delhi, Pune, and Chennai, India",
      "Strong problem-solving skills, data structures & algorithms, and object-oriented programming fundamentals",
      "Review the official Amazon Jobs listing for complete role requirements and application instructions",
    ],
    applyUrl: "https://atoz.amazon/en-us/jobs/job/10627794",
    postedAt: "2026-12-15",
  },
  {
    slug: "cognizant-data-scientist-hyderabad",
    title: "Data Scientist",
    company: "Cognizant",
    location: "Hyderabad, India",
    workMode: "On-site",
    type: "Full-time",
    level: "Fresher",
    description:
      "Cognizant is hiring a Data Scientist in Hyderabad, India, open to both freshers and experienced candidates with Bachelor's or Master's degrees. Work on applied analytics, statistical modeling, and machine learning solutions for enterprise clients.",
    requirements: [
      "Qualification: Bachelor's / Master's Degree",
      "Experience: Freshers / Experienced",
      "Location: Hyderabad, India",
      "Strong foundation in data science, statistical analysis, Python/SQL, and machine learning workflows",
      "Review the official Cognizant Careers posting for full eligibility and technical qualifications",
    ],
    applyUrl:
      "https://careers.cognizant.com/india-en/jobs/20000407988/data-scientist/",
    postedAt: "2026-12-15",
  },
  {
    slug: "infosys-business-analyst-pan-india",
    title: "Business Analyst",
    company: "Infosys",
    location: "PAN India",
    workMode: "On-site",
    type: "Full-time",
    level: "Fresher",
    description:
      "Infosys is hiring a Business Analyst across PAN India, open to freshers and experienced professionals holding a Bachelor's or Master's degree. Bridge business requirements and technology delivery across enterprise transformation engagements.",
    requirements: [
      "Qualification: Bachelor's / Master's Degree",
      "Experience: Freshers / Experienced",
      "Location: PAN India",
      "Strong analytical thinking, requirement gathering, documentation, and stakeholder communication skills",
      "Review the official Infosys Careers posting for complete job description and eligibility",
    ],
    applyUrl:
      "https://career.infosys.com/jobdesc?jobReferenceCode=INFSYS-EXTERNAL-256970&sourceId=1",
    postedAt: "2026-12-15",
  },
  {
    slug: "rockwell-automation-trainee-chennai",
    title: "Trainee",
    company: "Rockwell Automation",
    location: "Chennai, India",
    workMode: "On-site",
    type: "Full-time",
    level: "Fresher",
    description:
      "Rockwell Automation is hiring freshers for a Trainee role in Chennai, India. Open to Bachelor's and Master's degree graduates looking to start their career with a global leader in industrial automation and digital transformation.",
    requirements: [
      "Qualifications: Bachelor's / Master's Degree",
      "Experience: Freshers",
      "Location: Chennai, India",
      "Strong engineering or technical fundamentals, problem-solving skills, and eagerness to learn",
      "Review the official Rockwell Automation Careers listing for complete eligibility and role details",
    ],
    applyUrl:
      "https://rockwellautomation.wd1.myworkdayjobs.com/en-US/External_Rockwell_Automation/job/Trainee_R26-8630-1?locationCountry=c4f78be1a8f14da0ab49ce1162348a5e",
    postedAt: "2026-12-15",
  },
  {
    slug: "bhel-engineer-executive-supervisor-trainee-pan-india",
    title: "Engineer, Executive & Supervisor Trainee",
    company: "Bharat Heavy Electricals Limited (BHEL)",
    location: "Pan India (BHEL units & power sector sites)",
    workMode: "On-site",
    type: "Full-time",
    level: "Fresher",
    salary: "ET approx. ₹12 LPA CTC | ST approx. ₹7.5 LPA CTC",
    description:
      "Bharat Heavy Electricals Limited (BHEL), a Maharatna PSU, is hiring freshers for 415 Trainee vacancies across Pan India—200 Engineer/Executive Trainee (ET) posts and 215 Supervisor Trainee (ST) posts at BHEL units and power sector sites. Apply online before 28 Dec 2026, 11:45 PM.",
    requirements: [
      "Engineer/Executive Trainee (200 posts): BE/BTech, CA/CMA, or Graduation + HR PG",
      "Supervisor Trainee (215 posts): Diploma in Engineering, BBA/BSW/BMS, or BCom with 65%",
      "Experience: Freshers",
      "Core Skills: Core discipline knowledge, Aptitude, Reasoning, and English",
      "Location: Pan India (BHEL units & power sector sites)",
      "Application Deadline: 28 Dec 2026, 11:45 PM",
    ],
    applyUrl:
      "https://cdn.digialm.com/EForms/configuredHtml/33192/103379/HHccs0RNZAobMPyMcO/Index.html",
    postedAt: "2026-12-15",
    expiresAt: "2026-12-28",
  },
  {
    slug: "deloitte-associate-content-management-bengaluru-hyderabad",
    title: "Associate - Content Management",
    company: "Deloitte",
    location: "Bengaluru / Hyderabad, India",
    workMode: "Hybrid",
    type: "Full-time",
    level: "Fresher",
    description:
      "Deloitte USI is hiring an Associate - Content Management across Bengaluru and Hyderabad, India (0–3 years experience). Open to Bachelor's and Master's degree graduates interested in member firm engagement, knowledge and content operations, and stakeholder support. Review the official Deloitte Careers posting for complete eligibility and application details.",
    requirements: [
      "Qualifications: Bachelor's / Master's Degree",
      "Experience: 0–3 Years",
      "Location: Bengaluru / Hyderabad, India",
      "Strong written communication, content organization, and stakeholder coordination skills",
      "Review the official Deloitte Careers posting for complete role responsibilities and eligibility",
    ],
    applyUrl:
      "https://usijobs.deloitte.com/en_US/careersUSI/JobDetail/USI-EH27-Analyst-Member-Firm-Engagement-Hyderabad-Bengaluru/378080",
    postedAt: "2026-12-15",
  },
  {
    slug: "mcafee-golang-python-platform-engineer-bengaluru",
    title: "Golang / Python Platform Engineer",
    company: "McAfee",
    location: "Bengaluru, India",
    workMode: "Hybrid",
    type: "Full-time",
    level: "Mid-level",
    description:
      "McAfee is hiring an experienced Golang / Python Platform Engineer in Bengaluru, India (Hybrid). Open to Bachelor's and Master's degree holders ready to build scalable, resilient security platform services with Go and Python. Review the official McAfee Careers listing for complete technical scope, experience requirements, and team details.",
    requirements: [
      "Qualifications: Bachelor's / Master's Degree",
      "Experience: Experienced engineering professionals",
      "Location: Bengaluru, India (Hybrid)",
      "Strong hands-on experience building backend or platform services in Golang and Python",
      "Review the official McAfee Careers posting for full technical qualifications and application instructions",
    ],
    applyUrl: "https://careers.mcafee.com/jobs/1989?lang=en-us",
    postedAt: "2026-12-15",
  },
  {
    slug: "cornerstone-intern-pune",
    title: "Intern",
    company: "Cornerstone",
    location: "Pune, India",
    workMode: "On-site",
    type: "Internship",
    level: "Fresher",
    description:
      "Cornerstone is hiring freshers for an Internship role in Pune, India. Open to Bachelor's degree graduates looking to kickstart their career with a global workforce agility and talent software company. Review the official Cornerstone Careers requisition for team details, role expectations, and eligibility criteria.",
    requirements: [
      "Qualification: Bachelor's Degree",
      "Experience: Freshers",
      "Location: Pune, India",
      "Strong analytical thinking, communication, and eagerness to learn",
      "Review the official Cornerstone Careers requisition for complete role details and application steps",
    ],
    applyUrl:
      "https://cornerstone.csod.com/ux/ats/careersite/2/home/requisition/11869?c=cornerstone&sq=Intern&lq=Pune%2C%20Maharashtra%2C%20India&pl=ChIJARFGZy6_wjsRQ-Oenb9DjYI&referralToken=3Ca_dG0QUECoxnkOLFcN_A",
    postedAt: "2026-12-15",
  },
  {
    slug: "siemens-software-engineer-associate-noida",
    title: "Software Engineer Associate",
    company: "Siemens",
    location: "Noida, India",
    workMode: "On-site",
    type: "Full-time",
    level: "Fresher",
    description:
      "Siemens is hiring for a full-time Software Engineer Associate in Noida, India (0–2 years experience). Open to Bachelor's and Master's degree graduates looking to build reliable software solutions with a global technology and engineering leader. Check the official Siemens Careers posting for complete role responsibilities and eligibility details.",
    requirements: [
      "Qualifications: Bachelor's / Master's Degree",
      "Experience: 0–2 Years",
      "Location: Noida, India",
      "Strong software engineering fundamentals, coding skills, and analytical problem-solving",
      "Review the official Siemens Careers posting for full technical requirements and application steps",
    ],
    applyUrl:
      "https://jobs.siemens.com/en_US/externaljobs/JobDetail/532382?ste_sid=25f074069fb9c26f75a42cdbcb275919",
    postedAt: "2026-12-15",
  },
  {
    slug: "microsoft-software-engineer-ii",
    title: "Software Engineer II",
    company: "Microsoft",
    location: "See official posting",
    workMode: "Hybrid",
    type: "Full-time",
    level: "Mid-level",
    description:
      "Microsoft is hiring talented and passionate software engineering professionals for a full-time Software Engineer II position. Join a global technology leader to build innovative technology, solve complex engineering problems, and grow your career. Review the official Microsoft Careers listing for complete job description, location, and eligibility details.",
    requirements: [
      "Full-time Software Engineer II opportunity at Microsoft",
      "Strong software engineering fundamentals, problem-solving ability, and passion for building scalable technology",
      "Review the official Microsoft Careers posting for complete eligibility criteria, location, and technical requirements",
    ],
    applyUrl:
      "https://apply.careers.microsoft.com/careers/job/1970393557109482?domain=microsoft.com&hl=en",
    postedAt: "2026-12-05",
  },
  {
    slug: "rolls-royce-intern-software-testing-diagnostic-pune",
    title: "Intern – Software Testing & Diagnostic",
    company: "Rolls-Royce",
    location: "Pune, India",
    workMode: "On-site",
    type: "Internship",
    level: "Fresher",
    salary: "As per Company Standards",
    description:
      "Rolls-Royce Internship 2026 is inviting applications from fresh B.E / B.Tech graduates for the Intern – Software Testing & Diagnostic role in Pune, India. Apply your foundation in Electronic or Software Engineering across Python, C, C++, and CAN diagnostics while collaborating with teams working on power products and diesel engine systems.",
    requirements: [
      "Education: B.E / B.Tech (Graduation)",
      "Experience: Freshers · Full-Time Internship",
      "Proficient in Python, C, and C++, with an understanding of CAN (Controller Area Network)",
      "Proficient with basic concepts of Electronic Engineering / Software Engineering (Computer Science)",
      "Some understanding of diesel engines and power products is ideal",
      "Strong analytical thinking, problem-solving, research, technical writing, and communication skills",
    ],
    applyUrl:
      "https://careerten.com/rolls-royce-internship-2026-intern-software-testing-diagnostic",
    postedAt: "2026-12-05",
  },
  {
    slug: "ey-associate-analyst-india",
    title: "Associate Analyst",
    company: "EY (Ernst & Young)",
    location: "India",
    workMode: "On-site",
    type: "Full-time",
    level: "Fresher",
    salary: "₹6 – 8 LPA (Reported)",
    description:
      "EY (Ernst & Young) Off-Campus Hiring 2026 is inviting applications from fresh graduates for the Associate Analyst role in India. Work with a globally recognised professional services firm to gain exposure to professional and business operations, sharpen analytical and problem-solving skills, build industry knowledge, and establish a strong foundation for your career.",
    requirements: [
      "Experience: Freshers (fresh graduates looking to start their careers)",
      "Qualification: Degree requirements not specified — check the official EY job posting for complete eligibility criteria",
      "Strong interest in analytical and business-oriented roles",
      "Solid problem-solving skills and eagerness to learn business operations",
      "Clear communication and readiness to build corporate and industry experience",
    ],
    applyUrl:
      "https://eyglobal.yello.co/jobs/yZimmWg4kDLz6r3kMgWfWw?job_board_id=c1riT-B2O-KySgYWsZO1Q",
    postedAt: "2026-12-04",
  },
  {
    slug: "johnson-controls-it-intern-pune",
    title: "IT Intern",
    company: "Johnson Controls",
    location: "Pune, India",
    workMode: "On-site",
    type: "Internship",
    level: "Fresher",
    salary: "₹30,000 – ₹50,000 / month",
    description:
      "Johnson Controls Off-Campus Hiring 2026 is hiring fresh engineering graduates (B.E. / B.Tech) for an IT Intern role in Pune, India. Work with a global technology and engineering company to gain practical exposure to IT operations and enterprise technology, sharpen your technical and problem-solving skills, and build a strong foundation for your corporate career.",
    requirements: [
      "Qualification: B.E. / B.Tech (fresh graduates looking to start their careers)",
      "Experience: Freshers",
      "Strong interest in IT operations and technology-related roles",
      "Solid analytical, technical, and problem-solving aptitude",
      "Eagerness to gain hands-on corporate experience and collaborate across teams",
    ],
    applyUrl: "https://jobs.johnsoncontrols.com/job/WD30286302",
    postedAt: "2026-12-03",
  },
  {
    slug: "hp-enterprise-financial-analyst-sales-processing-analyst-bangalore",
    title: "Financial Analyst / Sales Processing Analyst",
    company: "Hewlett Packard Enterprise",
    location: "Bangalore, India",
    workMode: "On-site",
    type: "Full-time",
    level: "Fresher",
    description:
      "Hewlett Packard Enterprise (HPE) Off Campus Drive 2026 is hiring freshers (0–2 years experience) for Financial Analyst and Sales Processing Analyst roles in Bangalore. In the Finance and Corporate Strategy team, you will ensure the business's capital strategies are operationally supported and strategically focused—gathering and analyzing financial data to influence business decisions, drive initiatives, and secure strong return on investment.",
    requirements: [
      "Bachelor's or Master's degree (any batch graduates eligible; business or economics focus recommended)",
      "Experience: Fresher – 2 Years (typically 0+ years of experience as a financial analyst)",
      "Provide financial analysis, perform data extraction, and analyze data to make recommendations",
      "Handle financial business issues, support business initiatives with analytics, and learn company financial processes",
      "Basic understanding of accounting processes and strong analytical skills",
      "Proficiency in business applications (such as Microsoft Excel), communication, and teamwork",
    ],
    applyUrl: "https://careers.hpe.com/us/en/job/1217428/Financial-Analyst",
    applyLinks: [
      {
        label: "Apply: Financial Analyst",
        url: "https://careers.hpe.com/us/en/job/1217428/Financial-Analyst",
      },
      {
        label: "Apply: Sales Processing Analyst",
        url: "https://careers.hpe.com/us/en/job/1217728/Sales-Processing-Analyst-1",
      },
    ],
    postedAt: "2026-12-01",
  },
  {
    slug: "senior-frontend-engineer-linear-craft",
    title: "Senior Frontend Engineer (Design Systems)",
    company: "Northstar Labs",
    location: "San Francisco, CA / US Remote",
    workMode: "Remote",
    type: "Full-time",
    level: "Senior",
    salary: "$175,000 – $215,000 + equity",
    description:
      "Lead the architecture of Northstar's zero-latency collaborative workspace UI. You will own our accessible component primitives, keyboard-first command surfaces, and WebGL-free canvas performance across desktop and web.",
    requirements: [
      "5+ years shipping production TypeScript and React / Next.js applications",
      "Deep command of semantic HTML, WAI-ARIA patterns, and CSS layout systems",
      "Track record optimizing Core Web Vitals (INP, CLS, LCP) on dense interactive UIs",
      "Strong product taste and comfort partnering directly with founders and designers",
    ],
    applyUrl: "https://example.com/careers/northstar-senior-frontend",
    postedAt: "2026-11-26",
    expiresAt: "2026-11-30",
  },
  {
    slug: "founding-product-engineer-kinetic",
    title: "Founding Product Engineer",
    company: "Kinetic AI",
    location: "New York, NY",
    workMode: "Hybrid",
    type: "Full-time",
    level: "Founding",
    salary: "$160,000 – $195,000 + 1.0% equity",
    description:
      "Join a four-person seed team building developer observability for real-time voice and agent workflows. You will ship end-to-end features weekly from customer calls straight into production.",
    requirements: [
      "Experience building full-stack TypeScript web products with Next.js App Router",
      "Ability to turn ambiguous customer workflows into crisp, fast interfaces",
      "Familiarity with streaming APIs, telemetry pipelines, and PostgreSQL",
      "Bias for shipping small, measurable increments with high engineering rigor",
    ],
    applyUrl: "https://example.com/careers/kinetic-founding-engineer",
    postedAt: "2026-11-22",
    expiresAt: "2026-11-29",
  },
  {
    slug: "staff-platform-engineer-arc-cloud",
    title: "Staff Platform Engineer (Edge Runtime)",
    company: "Arc Cloud",
    location: "London, UK / EMEA",
    workMode: "Remote",
    type: "Full-time",
    level: "Staff",
    salary: "£125,000 – £150,000",
    description:
      "Design and harden multi-region container scheduling and cold-start optimization for Arc's globally distributed compute mesh. Work closely with runtime maintainers and enterprise infrastructure teams.",
    requirements: [
      "7+ years building distributed systems, proxies, or developer platforms in Go or Rust",
      "Deep knowledge of Linux namespaces, cgroups, eBPF, or Firecracker microVMs",
      "Experience leading technical RFCs and mentoring senior infrastructure engineers",
      "Clear written communication across async, distributed engineering teams",
    ],
    applyUrl: "https://example.com/careers/arc-staff-platform",
    postedAt: "2026-11-18",
    expiresAt: "2026-11-28",
  },
  {
    slug: "growth-seo-engineer-verve",
    title: "Technical SEO & Growth Engineer",
    company: "Verve Commerce",
    location: "Austin, TX",
    workMode: "On-site",
    type: "Full-time",
    level: "Mid-level",
    salary: "$130,000 – $155,000",
    description:
      "Own programmatic landing pages, structured data architecture, and crawl budget efficiency across millions of merchant catalog pages. Bridge engineering and organic growth to compound non-paid acquisition.",
    requirements: [
      "3+ years working with Next.js SSR/SSG, sitemaps, canonicals, and Schema.org JSON-LD",
      "Fluency in log-file crawl analysis, Search Console diagnostics, and Lighthouse",
      "Ability to build A/B testable templates without hurting page speed or semantics",
      "Analytical mindset with SQL and event attribution experience",
    ],
    applyUrl: "https://example.com/careers/verve-seo-engineer",
    postedAt: "2026-11-14",
    expiresAt: "2026-11-25",
  },
  {
    slug: "product-designer-motion-systems-loomis",
    title: "Senior Product Designer (Interaction & Motion)",
    company: "Loomis Studio",
    location: "Berlin, Germany / CET",
    workMode: "Hybrid",
    type: "Contract",
    level: "Senior",
    description:
      "Partner with our core product squad over a 6-month engagement to refine onboarding flows, interactive product tours, and a dark-mode-first component library.",
    requirements: [
      "Portfolio demonstrating shipped B2B SaaS or developer tools with refined micro-interactions",
      "Fluency in Figma variables, design tokens, and prototyping with Framer Motion or CSS",
      "Strong accessibility instincts around contrast, focus states, and reduced-motion",
      "Available at least 30 hours/week overlapping CET business hours",
    ],
    applyUrl: "https://example.com/careers/loomis-product-designer",
    postedAt: "2026-11-09",
    expiresAt: "2026-11-20",
  },
  {
    slug: "backend-api-engineer-cobalt-archive",
    title: "Backend API Engineer (Billing & Ledger)",
    company: "Cobalt Ledger",
    location: "Toronto, Canada",
    workMode: "Remote",
    type: "Part-time",
    level: "Mid-level",
    salary: "CAD $85/hr – $105/hr",
    description:
      "Help maintain double-entry ledger reconciliation workers, idempotent webhook processors, and audit-ready export endpoints for mid-market finance teams.",
    requirements: [
      "3+ years designing reliable REST/GraphQL APIs in TypeScript, Go, or Python",
      "Strong grasp of database transactions, idempotency keys, and retry semantics",
      "Experience integrating Stripe Connect or multi-currency settlement systems",
      "Comfortable writing thorough integration tests and concise runbooks",
    ],
    applyUrl: "https://example.com/careers/cobalt-backend-api",
    postedAt: "2026-10-05",
    expiresAt: "2026-11-15",
  },
];

export function isJobExpired(job: Job, referenceDate = new Date()): boolean {
  if (!job.expiresAt) return false;
  // Treat expiresAt (YYYY-MM-DD) as inclusive through the end of that UTC day.
  const expiryEndMs = Date.parse(`${job.expiresAt}T23:59:59.999Z`);
  if (Number.isNaN(expiryEndMs)) return false;
  return referenceDate.getTime() > expiryEndMs;
}

export function getSortedJobs(): Job[] {
  return [...jobs].sort((a, b) => b.postedAt.localeCompare(a.postedAt));
}

export function getLatestJobs(limit = 4): Job[] {
  return getSortedJobs().slice(0, limit);
}

export function getActiveJobs(limit?: number): Job[] {
  const active = getSortedJobs().filter((job) => !isJobExpired(job));
  return typeof limit === "number" ? active.slice(0, limit) : active;
}

export function getJobBySlug(slug: string): Job | undefined {
  return jobs.find((job) => job.slug === slug);
}

export function formatJobDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}
