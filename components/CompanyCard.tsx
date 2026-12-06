import { ArrowRight, MapPin } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/Badge";
import { CompanyAvatar } from "@/components/ui/CompanyAvatar";
import { getCompanyMeta, getCompanySlug } from "@/lib/jobs-meta";

export interface CompanyCardProps {
  company: string;
  activeRoleCount: number;
  totalRoleCount: number;
  locations: string[];
}

export function CompanyCard({
  company,
  activeRoleCount,
  totalRoleCount,
  locations,
}: CompanyCardProps) {
  const meta = getCompanyMeta(company);
  const companySlug = getCompanySlug(company);
  const locationSummary =
    locations.length > 0 ? locations.slice(0, 2).join(" • ") : "Multiple hubs";

  return (
    <Link
      href={`/companies/${companySlug}`}
      className="group flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs transition duration-150 hover:-translate-y-0.5 hover:border-[#CBD5E1] hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5]"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <CompanyAvatar company={company} size="md" />
          <Badge variant={activeRoleCount > 0 ? "success" : "neutral"}>
            {activeRoleCount > 0
              ? `${activeRoleCount} open`
              : `${totalRoleCount} archived`}
          </Badge>
        </div>

        <h3 className="mt-4 text-base font-semibold text-[#0F172A] transition group-hover:text-[#4F46E5]">
          {company}
        </h3>
        <p className="mt-1 text-sm leading-relaxed text-[#475569]">
          {meta.tagline}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-[#F1F5F9] pt-3.5 text-xs text-[#475569]">
        <span className="inline-flex items-center gap-1.5 truncate">
          <MapPin aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-[#94A3B8]" />
          <span className="truncate">{locationSummary}</span>
        </span>
        <span className="inline-flex shrink-0 items-center gap-1 font-semibold text-[#4F46E5] transition group-hover:translate-x-0.5">
          View roles
          <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
        </span>
      </div>
    </Link>
  );
}
