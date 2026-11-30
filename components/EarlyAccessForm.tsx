"use client";

import { useId, useState, type FormEvent } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Loader2 } from "lucide-react";

type InterestOption = "Building with AI" | "Jobs & internships" | "Both";

interface FormValues {
  fullName: string;
  email: string;
  phone: string;
  college: string;
  yearOfStudy: string;
  interest: InterestOption | "";
  message: string;
  website: string; // honeypot
}

type FieldName = keyof Omit<FormValues, "website">;
type FormErrors = Partial<Record<FieldName, string>>;

const INITIAL_VALUES: FormValues = {
  fullName: "",
  email: "",
  phone: "",
  college: "",
  yearOfStudy: "",
  interest: "",
  message: "",
  website: "",
};

const YEAR_OPTIONS = [
  "1st Year",
  "2nd Year",
  "3rd Year",
  "4th Year",
  "Masters / Postgrad",
  "Recent Graduate",
];

const INTEREST_OPTIONS: InterestOption[] = [
  "Building with AI",
  "Jobs & internships",
  "Both",
];

export function EarlyAccessForm() {
  const baseId = useId();
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>({});
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [serverError, setServerError] = useState("");
  const [submittedName, setSubmittedName] = useState("");

  const fieldId = (name: string) => `${baseId}-${name}`;
  const errorId = (name: string) => `${baseId}-${name}-error`;

  const validateField = (name: FieldName, value: string): string => {
    const trimmed = value.trim();
    switch (name) {
      case "fullName":
        return trimmed.length < 2 ? "Please enter your full name." : "";
      case "email":
        if (!trimmed) return "Please enter your email address.";
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)
          ? ""
          : "Please enter a valid email address.";
      case "phone":
        if (!trimmed) return "Please enter your phone or WhatsApp number.";
        return trimmed.replace(/\D/g, "").length < 7
          ? "Please enter a valid phone or WhatsApp number."
          : "";
      case "college":
        return trimmed.length < 2
          ? "Please enter your college or university."
          : "";
      case "yearOfStudy":
        return !trimmed ? "Please select your year of study." : "";
      case "interest":
        return !trimmed ? "Please choose what you are interested in." : "";
      default:
        return "";
    }
  };

  const validateAll = (current: FormValues): FormErrors => {
    const nextErrors: FormErrors = {};
    const requiredFields: FieldName[] = [
      "fullName",
      "email",
      "phone",
      "college",
      "yearOfStudy",
      "interest",
    ];

    for (const field of requiredFields) {
      const msg = validateField(field, current[field]);
      if (msg) nextErrors[field] = msg;
    }
    return nextErrors;
  };

  const handleChange = (name: FieldName, value: string) => {
    setValues((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (serverError) setServerError("");
  };

  const handleBlur = (name: FieldName) => {
    setTouched((prev) => ({ ...prev, [name]: true }));
    const msg = validateField(name, values[name]);
    setErrors((prev) => ({ ...prev, [name]: msg }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setServerError("");

    const validationErrors = validateAll(values);
    const errorKeys = Object.keys(validationErrors) as FieldName[];
    if (errorKeys.length > 0) {
      setErrors(validationErrors);
      setTouched({
        fullName: true,
        email: true,
        phone: true,
        college: true,
        yearOfStudy: true,
        interest: true,
      });
      document.getElementById(fieldId(errorKeys[0]))?.focus();
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/early-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });

      const data = (await response.json()) as { ok?: boolean; error?: string };

      if (!response.ok || !data.ok) {
        setServerError(
          data.error || "Something went wrong. Please try again in a moment."
        );
        return;
      }

      setSubmittedName(values.fullName.trim());
      setValues(INITIAL_VALUES);
      setTouched({});
      setErrors({});
    } catch {
      setServerError("Network error while submitting. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submittedName) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="rounded-2xl border border-sky-400/35 bg-[#0e131b] p-8 text-center shadow-[0_0_50px_-18px_rgba(56,189,248,0.3)] sm:p-10"
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-sky-400/35 bg-sky-500/15 text-sky-300">
          <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        </div>

        <h3 className="mt-4 text-2xl font-bold tracking-tight text-slate-50">
          You&apos;re on the early-access list, {submittedName}.
        </h3>
        <p className="mx-auto mt-2 max-w-md text-sm text-slate-300">
          We saved your details for the first cohort invite. Lock in a quick
          intro call below so we can learn what you&apos;re building.
        </p>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="#book"
            className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-sky-400 px-6 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-300"
          >
            <span>Book your slot now</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
          <button
            type="button"
            onClick={() => setSubmittedName("")}
            className="inline-flex min-h-12 items-center rounded-xl border border-slate-700 bg-[#07090d] px-5 py-3 text-sm font-medium text-slate-200 transition-colors hover:border-slate-600"
          >
            Submit another response
          </button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      aria-labelledby="early-access-heading"
      className="rounded-2xl border border-slate-800/90 bg-[#0e131b] p-6 shadow-[0_0_60px_-20px_rgba(56,189,248,0.18)] sm:p-8"
    >
      {/* Honeypot field hidden from users and screen readers */}
      <div className="sr-only" aria-hidden="true">
        <label htmlFor={fieldId("website")}>Website</label>
        <input
          id={fieldId("website")}
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={(e) =>
            setValues((prev) => ({ ...prev, website: e.target.value }))
          }
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label
            htmlFor={fieldId("fullName")}
            className="block text-sm font-medium text-slate-200"
          >
            Full name <span aria-hidden="true" className="text-sky-400">*</span>
          </label>
          <input
            id={fieldId("fullName")}
            name="fullName"
            type="text"
            autoComplete="name"
            required
            value={values.fullName}
            onChange={(e) => handleChange("fullName", e.target.value)}
            onBlur={() => handleBlur("fullName")}
            aria-invalid={touched.fullName && errors.fullName ? "true" : undefined}
            aria-describedby={errors.fullName ? errorId("fullName") : undefined}
            placeholder="Aarav Kulkarni"
            className="mt-1.5 min-h-12 w-full rounded-xl border border-slate-700 bg-[#07090d] px-4 text-base text-slate-100 placeholder:text-slate-500 focus-visible:border-sky-400"
          />
          {errors.fullName ? (
            <p id={errorId("fullName")} role="alert" className="mt-1.5 text-xs text-rose-300">
              {errors.fullName}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor={fieldId("email")}
            className="block text-sm font-medium text-slate-200"
          >
            Email <span aria-hidden="true" className="text-sky-400">*</span>
          </label>
          <input
            id={fieldId("email")}
            name="email"
            type="email"
            autoComplete="email"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            required
            value={values.email}
            onChange={(e) => handleChange("email", e.target.value)}
            onBlur={() => handleBlur("email")}
            aria-invalid={touched.email && errors.email ? "true" : undefined}
            aria-describedby={errors.email ? errorId("email") : undefined}
            placeholder="aarav@university.edu"
            className="mt-1.5 min-h-12 w-full rounded-xl border border-slate-700 bg-[#07090d] px-4 text-base text-slate-100 placeholder:text-slate-500 focus-visible:border-sky-400"
          />
          {errors.email ? (
            <p id={errorId("email")} role="alert" className="mt-1.5 text-xs text-rose-300">
              {errors.email}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor={fieldId("phone")}
            className="block text-sm font-medium text-slate-200"
          >
            Phone / WhatsApp <span aria-hidden="true" className="text-sky-400">*</span>
          </label>
          <input
            id={fieldId("phone")}
            name="phone"
            type="tel"
            autoComplete="tel"
            autoCorrect="off"
            autoCapitalize="none"
            spellCheck={false}
            required
            value={values.phone}
            onChange={(e) => handleChange("phone", e.target.value)}
            onBlur={() => handleBlur("phone")}
            aria-invalid={touched.phone && errors.phone ? "true" : undefined}
            aria-describedby={errors.phone ? errorId("phone") : undefined}
            placeholder="+91 98765 43210"
            className="mt-1.5 min-h-12 w-full rounded-xl border border-slate-700 bg-[#07090d] px-4 text-base text-slate-100 placeholder:text-slate-500 focus-visible:border-sky-400"
          />
          {errors.phone ? (
            <p id={errorId("phone")} role="alert" className="mt-1.5 text-xs text-rose-300">
              {errors.phone}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor={fieldId("college")}
            className="block text-sm font-medium text-slate-200"
          >
            College / University <span aria-hidden="true" className="text-sky-400">*</span>
          </label>
          <input
            id={fieldId("college")}
            name="college"
            type="text"
            autoComplete="organization"
            required
            value={values.college}
            onChange={(e) => handleChange("college", e.target.value)}
            onBlur={() => handleBlur("college")}
            aria-invalid={touched.college && errors.college ? "true" : undefined}
            aria-describedby={errors.college ? errorId("college") : undefined}
            placeholder="IIT Delhi / State University"
            className="mt-1.5 min-h-12 w-full rounded-xl border border-slate-700 bg-[#07090d] px-4 text-base text-slate-100 placeholder:text-slate-500 focus-visible:border-sky-400"
          />
          {errors.college ? (
            <p id={errorId("college")} role="alert" className="mt-1.5 text-xs text-rose-300">
              {errors.college}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor={fieldId("yearOfStudy")}
            className="block text-sm font-medium text-slate-200"
          >
            Year of study <span aria-hidden="true" className="text-sky-400">*</span>
          </label>
          <select
            id={fieldId("yearOfStudy")}
            name="yearOfStudy"
            required
            value={values.yearOfStudy}
            onChange={(e) => handleChange("yearOfStudy", e.target.value)}
            onBlur={() => handleBlur("yearOfStudy")}
            aria-invalid={touched.yearOfStudy && errors.yearOfStudy ? "true" : undefined}
            aria-describedby={errors.yearOfStudy ? errorId("yearOfStudy") : undefined}
            className="mt-1.5 min-h-12 w-full rounded-xl border border-slate-700 bg-[#07090d] px-4 text-base text-slate-100 focus-visible:border-sky-400"
          >
            <option value="">Select year</option>
            {YEAR_OPTIONS.map((year) => (
              <option key={year} value={year}>
                {year}
              </option>
            ))}
          </select>
          {errors.yearOfStudy ? (
            <p id={errorId("yearOfStudy")} role="alert" className="mt-1.5 text-xs text-rose-300">
              {errors.yearOfStudy}
            </p>
          ) : null}
        </div>

        <div>
          <label
            htmlFor={fieldId("interest")}
            className="block text-sm font-medium text-slate-200"
          >
            What are you interested in?{" "}
            <span aria-hidden="true" className="text-sky-400">*</span>
          </label>
          <select
            id={fieldId("interest")}
            name="interest"
            required
            value={values.interest}
            onChange={(e) => handleChange("interest", e.target.value)}
            onBlur={() => handleBlur("interest")}
            aria-invalid={touched.interest && errors.interest ? "true" : undefined}
            aria-describedby={errors.interest ? errorId("interest") : undefined}
            className="mt-1.5 min-h-12 w-full rounded-xl border border-slate-700 bg-[#07090d] px-4 text-base text-slate-100 focus-visible:border-sky-400"
          >
            <option value="">Select an option</option>
            {INTEREST_OPTIONS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
          {errors.interest ? (
            <p id={errorId("interest")} role="alert" className="mt-1.5 text-xs text-rose-300">
              {errors.interest}
            </p>
          ) : null}
        </div>
      </div>

      <div className="mt-5">
        <label
          htmlFor={fieldId("message")}
          className="block text-sm font-medium text-slate-200"
        >
          Short message <span className="text-xs font-normal text-slate-400">(optional)</span>
        </label>
        <textarea
          id={fieldId("message")}
          name="message"
          rows={3}
          value={values.message}
          onChange={(e) => handleChange("message", e.target.value)}
          placeholder="Tell us about an AI project you are building or the roles you are targeting..."
          className="mt-1.5 w-full rounded-xl border border-slate-700 bg-[#07090d] px-4 py-3 text-base text-slate-100 placeholder:text-slate-500 focus-visible:border-sky-400"
        />
      </div>

      {serverError ? (
        <p role="alert" className="mt-4 rounded-xl border border-rose-400/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-200">
          {serverError}
        </p>
      ) : null}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-slate-400">
          Free for students. Takes under 30 seconds.
        </p>

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-sky-400 px-6 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-300 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              <span>Submitting...</span>
            </>
          ) : (
            <>
              <span>Request early access</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </>
          )}
        </button>
      </div>
    </form>
  );
}
