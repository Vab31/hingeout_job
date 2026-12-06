import type { ReactNode } from "react";

export type BadgeVariant =
  | "neutral"
  | "primary"
  | "secondary"
  | "success"
  | "warning"
  | "danger";

const BADGE_CLASSES: Record<BadgeVariant, string> = {
  neutral: "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569]",
  primary: "border-indigo-200/80 bg-indigo-50 text-[#4F46E5]",
  secondary: "border-blue-200/80 bg-blue-50 text-[#2563EB]",
  success: "border-emerald-200/80 bg-emerald-50 text-[#16A34A]",
  warning: "border-amber-200/80 bg-amber-50 text-[#D97706]",
  danger: "border-red-200/80 bg-red-50 text-[#DC2626]",
};

export interface BadgeProps {
  variant?: BadgeVariant;
  className?: string;
  children: ReactNode;
}

export function Badge({
  variant = "neutral",
  className = "",
  children,
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium ${BADGE_CLASSES[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
