export interface UpcomingProduct {
  id: string;
  name: string;
  category: string;
  teaser: string;
  eta: string;
}

export const upcomingProducts: UpcomingProduct[] = [
  {
    id: "signal-radar",
    name: "Signal Radar",
    category: "Job Intelligence",
    teaser:
      "Track engineering team hiring velocity, tech stack shifts, and open roles before they hit aggregators.",
    eta: "Early 2027",
  },
  {
    id: "craft-folio",
    name: "Craft Folio",
    category: "Proof of Work",
    teaser:
      "Ship a lightweight, SEO-indexed portfolio for engineers and designers in under five minutes.",
    eta: "Q1 2027",
  },
  {
    id: "salary-lens",
    name: "Salary Lens",
    category: "Compensation",
    teaser:
      "Transparent total-comp benchmarks across remote, hybrid, and founding-stage startups.",
    eta: "Q2 2027",
  },
];
