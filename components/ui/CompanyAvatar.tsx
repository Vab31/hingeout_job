import { getCompanyMeta } from "@/lib/jobs-meta";

export interface CompanyAvatarProps {
  company: string;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const SIZE_CLASSES = {
  sm: "h-9 w-9 text-xs rounded-lg",
  md: "h-11 w-11 text-sm rounded-xl",
  lg: "h-14 w-14 text-base rounded-2xl",
};

export function CompanyAvatar({
  company,
  size = "md",
  className = "",
}: CompanyAvatarProps) {
  const meta = getCompanyMeta(company);

  return (
    <div
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center border font-bold tracking-tight ${SIZE_CLASSES[size]} ${meta.bgClass} ${meta.textClass} ${meta.borderClass} ${className}`}
    >
      {meta.initials}
    </div>
  );
}
