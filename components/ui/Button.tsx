import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "ghost"
  | "softPrimary"
  | "softSuccess";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[#4F46E5] text-white border border-transparent shadow-xs hover:bg-[#4338CA] active:bg-[#3730A3]",
  secondary:
    "bg-[#2563EB] text-white border border-transparent shadow-xs hover:bg-[#1D4ED8]",
  outline:
    "bg-white text-[#0F172A] border border-[#E2E8F0] shadow-xs hover:border-[#CBD5E1] hover:bg-[#F8FAFC]",
  ghost:
    "bg-transparent text-[#475569] border border-transparent hover:bg-[#F1F5F9] hover:text-[#0F172A]",
  softPrimary:
    "bg-indigo-50 text-[#4F46E5] border border-indigo-200 hover:bg-indigo-100",
  softSuccess:
    "bg-emerald-50 text-[#15803D] border border-emerald-200 hover:bg-emerald-100",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "min-h-9 px-3.5 py-1.5 text-sm rounded-lg gap-1.5",
  md: "min-h-11 px-4.5 py-2.5 text-sm rounded-xl gap-2",
  lg: "min-h-12 px-6 py-3 text-base rounded-xl gap-2",
};

export function buttonStyles({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className = "",
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  className?: string;
} = {}): string {
  return [
    "inline-flex items-center justify-center font-semibold transition-colors duration-150",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5]",
    "disabled:pointer-events-none disabled:opacity-55 cursor-pointer",
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    fullWidth ? "w-full" : "",
    className,
  ]
    .filter(Boolean)
    .join(" ");
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  children: ReactNode;
}

export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  type = "button",
  className = "",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonStyles({ variant, size, fullWidth, className })}
      {...props}
    >
      {children}
    </button>
  );
}
