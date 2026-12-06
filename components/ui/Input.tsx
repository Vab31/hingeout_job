import type { InputHTMLAttributes, ReactNode } from "react";

export interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
  error?: string;
  leadingIcon?: ReactNode;
  wrapperClassName?: string;
}

export function Input({
  id,
  label,
  hint,
  error,
  leadingIcon,
  className = "",
  wrapperClassName = "",
  ...props
}: InputProps) {
  const hintId = hint && id ? `${id}-hint` : undefined;
  const errorId = error && id ? `${id}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;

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

        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className={`min-h-11 w-full rounded-xl border bg-white px-3.5 py-2.5 text-base text-[#0F172A] placeholder:text-[#94A3B8] transition-colors outline-none ${
            leadingIcon ? "pl-10" : ""
          } ${
            error
              ? "border-[#DC2626] focus:border-[#DC2626] focus:ring-2 focus:ring-[#DC2626]/15"
              : "border-[#E2E8F0] focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15"
          } ${className}`}
          {...props}
        />
      </div>

      {hint && !error ? (
        <p id={hintId} className="mt-1.5 text-xs text-[#475569]">
          {hint}
        </p>
      ) : null}

      {error ? (
        <p id={errorId} role="alert" className="mt-1.5 text-xs font-medium text-[#DC2626]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
