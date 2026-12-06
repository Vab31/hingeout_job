import type { Metadata } from "next";
import { AnalyticsDashboard } from "@/components/AnalyticsDashboard";

export const metadata: Metadata = {
  title: "Visitor Analytics Dashboard",
  description: "Private visitor, job view, and click analytics for HingeOut.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function DashboardPage() {
  return (
    <div className="bg-[#F8FAFC] py-10 sm:py-14">
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
            Analytics
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-[#0F172A] sm:text-4xl">
            Visitor dashboard
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#475569] sm:text-base">
            Track website visits, unique visitors, job page views, external apply
            clicks, and share activity across HingeOut.
          </p>
        </div>

        <div className="mt-8">
          <AnalyticsDashboard />
        </div>
      </section>
    </div>
  );
}
