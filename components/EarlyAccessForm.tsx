"use client";

import { ArrowRight, CheckCircle2, Mail, MessageSquare } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { useToast } from "@/components/ui/Toast";

type InterestOption = "Internships" | "Full-time jobs" | "Jobs & internships";

const YEAR_OPTIONS = [
  "1st Year",
  "2nd Year",
  "3rd Year",
  "4th Year / Final Year",
  "Recent Graduate / Fresher",
  "Working Professional",
];

const INTEREST_OPTIONS: InterestOption[] = [
  "Jobs & internships",
  "Internships",
  "Full-time jobs",
];

interface FormValues {
  fullName: string;
  email: string;
  phone: string;
  college: string;
  yearOfStudy: string;
  interest: InterestOption;
  message: string;
  website: string;
}

const INITIAL_VALUES: FormValues = {
  fullName: "",
  email: "",
  phone: "",
  college: "",
  yearOfStudy: "3rd Year",
  interest: "Jobs & internships",
  message: "",
  website: "",
};

export function EarlyAccessForm() {
  const { showToast } = useToast();
  const [values, setValues] = useState<FormValues>(INITIAL_VALUES);
  const [errors, setErrors] = useState<Partial<Record<keyof FormValues, string>>>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedEmail, setSubmittedEmail] = useState<string | null>(null);

  function updateField<K extends keyof FormValues>(key: K, value: FormValues[K]) {
    setValues((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
    if (serverError) {
      setServerError(null);
    }
  }

  function validate(): boolean {
    const nextErrors: Partial<Record<keyof FormValues, string>> = {};

    if (!values.fullName.trim() || values.fullName.trim().length < 2) {
      nextErrors.fullName = "Please enter your full name.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
      nextErrors.email = "Please enter a valid email address.";
    }
    const digits = values.phone.replace(/\D/g, "");
    if (digits.length < 10) {
      nextErrors.phone = "Enter a 10+ digit phone or WhatsApp number.";
    }
    if (!values.college.trim() || values.college.trim().length < 2) {
      nextErrors.college = "Enter your college, university, or company.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setServerError(null);

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/early-access", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: values.fullName.trim(),
          email: values.email.trim(),
          phone: values.phone.trim(),
          college: values.college.trim(),
          yearOfStudy: values.yearOfStudy,
          interest: values.interest,
          message: values.message.trim() || undefined,
          website: values.website,
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        error?: string;
        message?: string;
      };

      if (!response.ok) {
        setServerError(
          payload.error || "Unable to save your alert preference right now.",
        );
        return;
      }

      const confirmedEmail = values.email.trim();
      setSubmittedEmail(confirmedEmail);
      setValues(INITIAL_VALUES);
      showToast({
        title: "Job alerts enabled",
        description: `Updates will be sent to ${confirmedEmail}.`,
        tone: "success",
      });
    } catch {
      setServerError("Network error while subscribing. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  if (submittedEmail) {
    return (
      <div className="rounded-2xl border border-emerald-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-[#16A34A]">
          <CheckCircle2 aria-hidden="true" className="h-6 w-6" />
        </div>
        <h3 className="mt-4 text-xl font-semibold text-[#0F172A]">
          You&apos;re subscribed to HingeOut job alerts
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#475569]">
          We&apos;ve registered <span className="font-semibold text-[#0F172A]">{submittedEmail}</span>{" "}
          for curated internships and full-time openings. You&apos;ll hear from us
          when high-signal opportunities go live.
        </p>
        <div className="mt-5">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSubmittedEmail(null)}
          >
            Update or add another alert
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8"
    >
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-[#F1F5F9] pb-4">
        <div>
          <h3 className="text-lg font-semibold text-[#0F172A]">
            Get personalized job updates
          </h3>
          <p className="mt-0.5 text-sm text-[#475569]">
            Curated alerts via email &amp; WhatsApp when matching roles launch.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-medium text-[#475569]">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#F8FAFC] px-2.5 py-1 border border-[#E2E8F0]">
            <Mail aria-hidden="true" className="h-3.5 w-3.5 text-[#4F46E5]" />
            Email
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#F8FAFC] px-2.5 py-1 border border-[#E2E8F0]">
            <MessageSquare aria-hidden="true" className="h-3.5 w-3.5 text-[#16A34A]" />
            WhatsApp
          </span>
        </div>
      </div>

      {/* Honeypot */}
      <div className="hidden" aria-hidden="true">
        <label htmlFor="alert-website">Website</label>
        <input
          id="alert-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={values.website}
          onChange={(event) => updateField("website", event.target.value)}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Input
          id="alert-full-name"
          name="fullName"
          label="Full name"
          placeholder="Aarav Sharma"
          required
          autoComplete="name"
          value={values.fullName}
          onChange={(event) => updateField("fullName", event.target.value)}
          error={errors.fullName}
        />

        <Input
          id="alert-email"
          name="email"
          type="email"
          label="Email address"
          placeholder="you@example.com"
          required
          autoComplete="email"
          value={values.email}
          onChange={(event) => updateField("email", event.target.value)}
          error={errors.email}
        />

        <Input
          id="alert-phone"
          name="phone"
          type="tel"
          label="Phone / WhatsApp"
          placeholder="+91 98765 43210"
          required
          autoComplete="tel"
          value={values.phone}
          onChange={(event) => updateField("phone", event.target.value)}
          error={errors.phone}
        />

        <Input
          id="alert-college"
          name="college"
          label="College or organization"
          placeholder="IIT, NIT, or current company"
          required
          value={values.college}
          onChange={(event) => updateField("college", event.target.value)}
          error={errors.college}
        />

        <Select
          id="alert-year"
          name="yearOfStudy"
          label="Current stage"
          value={values.yearOfStudy}
          onChange={(event) => updateField("yearOfStudy", event.target.value)}
        >
          {YEAR_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </Select>

        <Select
          id="alert-interest"
          name="interest"
          label="Opportunity preference"
          value={values.interest}
          onChange={(event) =>
            updateField("interest", event.target.value as InterestOption)
          }
        >
          {INTEREST_OPTIONS.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </Select>
      </div>

      <div className="mt-4">
        <label
          htmlFor="alert-message"
          className="mb-1.5 block text-sm font-medium text-[#0F172A]"
        >
          Preferred roles or skills <span className="text-[#94A3B8]">(optional)</span>
        </label>
        <textarea
          id="alert-message"
          name="message"
          rows={2}
          placeholder="e.g. Backend engineering, Python, Embedded systems, Pune/Bengaluru"
          value={values.message}
          onChange={(event) => updateField("message", event.target.value)}
          className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3.5 py-2.5 text-base text-[#0F172A] placeholder:text-[#94A3B8] transition-colors outline-none focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15"
        />
      </div>

      {serverError ? (
        <div
          role="alert"
          className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-medium text-[#DC2626]"
        >
          {serverError}
        </div>
      ) : null}

      <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-[#94A3B8]">
          No spam. Unsubscribe anytime in one click.
        </p>
        <Button
          type="submit"
          variant="primary"
          size="md"
          disabled={isSubmitting}
          className="w-full sm:w-auto"
        >
          {isSubmitting ? "Subscribing..." : "Subscribe to Job Updates"}
          {!isSubmitting ? (
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          ) : null}
        </Button>
      </div>
    </form>
  );
}
