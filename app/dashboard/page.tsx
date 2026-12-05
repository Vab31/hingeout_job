import type { Metadata } from "next";
import { AnalyticsDashboard } from "@/components/AnalyticsDashboard";

export const metadata: Metadata = {
  title: "Visitor Analytics Dashboard",
  description: "Private visitor, job view, and click analytics for Hingeout.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function DashboardPage() {
  return (
    <section className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <div className="max-w-2xl">
        <p className="text-xs font-semibold uppercase tracking-wider text-sky-400">
          Analytics
        </p>
        <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-slate-50 sm:text-4xl">
          Visitor dashboard
        </h1>
        <p className="mt-2.5 text-sm text-slate-400 sm:text-base">
          Track website visits, unique visitors, job page views, external apply
          clicks, and share activity across Hingeout.
        </p>
      </div>

      <div className="mt-8">
        <AnalyticsDashboard />
      </div>
    </section>
  );
}
