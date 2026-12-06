import { ChevronDown } from "lucide-react";
import type { ReactNode, SelectHTMLAttributes } from "react";

export interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  leadingIcon?: ReactNode;
  wrapperClassName?: string;
  children: ReactNode;
}

export function Select({
  id,
  label,
  leadingIcon,
  wrapperClassName = "",
  className = "",
  children,
  ...props
}: SelectProps) {
  return (
    <div className={wrapperClassName}>
      {label && id ? (
        <label
          htmlFor={id}
          className="mb-1.5 block text-sm font-medium text-[#0F172A]"
        >
          {label}
        </label>
      ) : null}

      <div className="relative">
        {leadingIcon ? (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-[#94A3B8]"
          >
            {leadingIcon}
          </span>
        ) : null}

        <select
          id={id}
          className={`min-h-11 w-full appearance-none rounded-xl border border-[#E2E8F0] bg-white py-2.5 pr-9 text-base text-[#0F172A] transition-colors outline-none focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15 ${
            leadingIcon ? "pl-10" : "pl-3.5"
          } ${className}`}
          {...props}
        >
          {children}
        </select>

        <ChevronDown
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-3 h-4 w-4 -translate-y-1/2 text-[#94A3B8]"
        />
      </div>
    </div>
  );
}
