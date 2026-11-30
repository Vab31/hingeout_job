"use client";

import { useId, useState, type FormEvent } from "react";
import { ArrowRight, Mail } from "lucide-react";
import { SITE_CONFIG } from "@/lib/site";

export function WaitlistForm() {
  const inputId = useId();
  const hintId = useId();
  const errorId = useId();
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState("");
  const [submittedEmail, setSubmittedEmail] = useState("");

  const validateEmail = (value: string): string => {
    const trimmed = value.trim();
    if (!trimmed) return "Please enter your email address.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      return "Please enter a valid email address (for example, you@domain.com).";
    }
    return "";
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setTouched(true);
    const nextError = validateEmail(email);
    setError(nextError);
    if (nextError) {
      document.getElementById(inputId)?.focus();
      return;
    }

    const cleanEmail = email.trim();
    setSubmittedEmail(cleanEmail);
    setEmail("");
    setTouched(false);
  };

  const mailtoHref = `mailto:${SITE_CONFIG.contactEmail}?subject=${encodeURIComponent(
    "Hingeout Products Waitlist"
  )}&body=${encodeURIComponent(
    `Please add ${submittedEmail || email.trim() || "my email"} to the Hingeout products waitlist.`
  )}`;

  const describedBy = error ? `${hintId} ${errorId}` : hintId;

  return (
    <div className="rounded-2xl border border-slate-800/90 bg-[#0e131b] p-6 sm:p-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl">
          <h3 className="text-lg font-semibold tracking-tight text-slate-100">
            Get early access when Hingeout products launch
          </h3>
          <p id={hintId} className="mt-1.5 text-sm text-slate-400">
            No spam. Phase 1 stores nothing on a server—join via the form or
            send a direct mailto request.
          </p>
        </div>

        {/* Swap action={SITE_CONFIG.waitlistMailto} with your form endpoint later */}
        <form
          action={SITE_CONFIG.waitlistMailto}
          method="GET"
          onSubmit={handleSubmit}
          noValidate
          className="w-full max-w-md"
        >
          <label
            htmlFor={inputId}
            className="block text-xs font-medium uppercase tracking-wider text-slate-300"
          >
            Email address
          </label>
          <div className="mt-2 flex flex-col gap-2.5 sm:flex-row">
            <input
              id={inputId}
              name="email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                if (error) setError("");
              }}
              onBlur={() => {
                if (touched || email.trim().length > 0) {
                  setTouched(true);
                  setError(validateEmail(email));
                }
              }}
              placeholder="you@company.com"
              autoComplete="email"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              enterKeyHint="send"
              required
              aria-invalid={error ? "true" : undefined}
              aria-describedby={describedBy}
              className="min-h-12 w-full flex-1 rounded-xl border border-slate-700 bg-[#07090d] px-4 text-base text-slate-100 placeholder:text-slate-500 focus-visible:border-sky-400"
            />
            <button
              type="submit"
              className="inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-xl bg-sky-400 px-5 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-300"
            >
              <span>Join waitlist</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {error ? (
            <p
              id={errorId}
              role="alert"
              className="mt-2 text-xs font-medium text-rose-300"
            >
              {error}
            </p>
          ) : null}

          <div aria-live="polite" className="mt-3">
            {submittedEmail ? (
              <p
                role="status"
                className="flex flex-wrap items-center gap-2 text-xs text-emerald-300"
              >
                <span>
                  Preview mode: ready to notify <strong>{submittedEmail}</strong>.
                </span>
                <a
                  href={mailtoHref}
                  className="inline-flex items-center gap-1 underline decoration-emerald-400/60 underline-offset-4 hover:text-emerald-200"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Open email client</span>
                </a>
              </p>
            ) : null}
          </div>
        </form>
      </div>
    </div>
  );
}
