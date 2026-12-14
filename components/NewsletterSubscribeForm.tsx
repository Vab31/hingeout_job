"use client";

import { Check, CheckCircle2, Mail, MessageCircle, Sparkles } from "lucide-react";
import { useState } from "react";
import { Button, buttonStyles } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  NEWSLETTER_FIELD_MAP,
  NEWSLETTER_FIELD_OPTIONS,
  NEWSLETTER_ROLE_OPTIONS,
  type NewsletterFieldKey,
  type NewsletterRolePreference,
} from "@/lib/newsletter";
import { SITE_CONFIG } from "@/lib/site";

export interface NewsletterSubscribeFormProps {
  defaultField?: NewsletterFieldKey;
  sourceJobSlug?: string;
  submitLabel?: string;
  emailInputId?: string;
  showWhatsAppLink?: boolean;
  secondaryAction?: React.ReactNode;
  onSubscribed?: (fields: NewsletterFieldKey[], message: string) => void;
}

export function NewsletterSubscribeForm({
  defaultField = "tech",
  sourceJobSlug = "",
  submitLabel = "Notify me",
  emailInputId = "newsletter-email",
  showWhatsAppLink = false,
  secondaryAction,
  onSubscribed,
}: NewsletterSubscribeFormProps) {
  const [email, setEmail] = useState("");
  const [selectedFields, setSelectedFields] = useState<NewsletterFieldKey[]>([
    defaultField,
  ]);
  const [rolePreference, setRolePreference] =
    useState<NewsletterRolePreference>("both");
  const [website, setWebsite] = useState("");
  const [emailError, setEmailError] = useState<string | undefined>();
  const [fieldError, setFieldError] = useState<string | undefined>();
  const [serverError, setServerError] = useState<string | undefined>();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);

  const toggleField = (fieldKey: NewsletterFieldKey) => {
    setFieldError(undefined);
    setServerError(undefined);
    setSelectedFields((prev) =>
      prev.includes(fieldKey)
        ? prev.filter((item) => item !== fieldKey)
        : [...prev, fieldKey],
    );
  };

  const allSelected = selectedFields.length === NEWSLETTER_FIELD_OPTIONS.length;

  const toggleSelectAll = () => {
    setFieldError(undefined);
    setServerError(undefined);
    if (allSelected) {
      setSelectedFields([defaultField]);
    } else {
      setSelectedFields(NEWSLETTER_FIELD_OPTIONS.map((item) => item.key));
    }
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setEmailError(undefined);
    setFieldError(undefined);
    setServerError(undefined);

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setEmailError("Please enter a valid email address.");
      return;
    }

    if (selectedFields.length === 0) {
      setFieldError("Select at least one field you want updates for.");
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/newsletter", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: trimmedEmail,
          fields: selectedFields,
          rolePreference,
          sourceJobSlug,
          website,
        }),
      });

      const payload = (await res.json()) as {
        ok?: boolean;
        error?: string;
        message?: string;
      };

      if (!res.ok || !payload.ok) {
        setServerError(
          payload.error ||
            "Could not save your subscription right now. Please try again.",
        );
        return;
      }

      const confirmation =
        payload.message ||
        "Subscribed! You'll get new matching openings in your inbox.";
      setSubmittedMessage(confirmation);
      onSubscribed?.(selectedFields, confirmation);
    } catch {
      setServerError("Network error while subscribing. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submittedMessage) {
    return (
      <div className="py-3 text-center">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 text-[#16A34A]">
          <CheckCircle2 aria-hidden="true" className="h-6 w-6" />
        </div>
        <h3 className="mt-3 text-base font-semibold text-[#0F172A]">
          {submittedMessage}
        </h3>
        <p className="mt-1.5 text-sm text-[#475569]">
          Selected fields:{" "}
          <span className="font-medium text-[#0F172A]">
            {selectedFields
              .map((key) => NEWSLETTER_FIELD_MAP[key].label)
              .join(", ")}
          </span>
        </p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5">
          {showWhatsAppLink ? (
            <a
              href={SITE_CONFIG.whatsappChannelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonStyles({ variant: "softSuccess", size: "md" })}
            >
              <MessageCircle aria-hidden="true" className="h-4 w-4" />
              <span>Join WhatsApp Channel</span>
            </a>
          ) : null}
          {secondaryAction}
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4" noValidate>
      {/* Honeypot input */}
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        className="hidden"
      />

      <div>
        <div className="mb-2 flex items-center justify-between gap-2">
          <span className="text-sm font-medium text-[#0F172A]">
            Choose your field(s)
          </span>
          <button
            type="button"
            onClick={toggleSelectAll}
            className="text-xs font-semibold text-[#4F46E5] hover:text-[#4338CA]"
          >
            {allSelected ? "Reset field" : "Select all fields"}
          </button>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          {NEWSLETTER_FIELD_OPTIONS.map((option) => {
            const selected = selectedFields.includes(option.key);
            return (
              <button
                key={option.key}
                type="button"
                aria-pressed={selected}
                onClick={() => toggleField(option.key)}
                className={`flex items-start gap-2.5 rounded-xl border p-3 text-left transition-colors ${
                  selected
                    ? "border-[#4F46E5] bg-[#EEF2FF]/75 text-[#0F172A]"
                    : "border-[#E2E8F0] bg-white text-[#475569] hover:border-[#CBD5E1] hover:bg-[#F8FAFC]"
                }`}
              >
                <span
                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                    selected
                      ? "border-[#4F46E5] bg-[#4F46E5] text-white"
                      : "border-[#CBD5E1] bg-white"
                  }`}
                >
                  {selected ? (
                    <Check aria-hidden="true" className="h-3 w-3" />
                  ) : null}
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-[#0F172A]">
                    {option.label}
                  </span>
                  <span className="mt-0.5 block text-xs leading-snug text-[#475569]">
                    {option.hint}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {fieldError ? (
          <p role="alert" className="mt-1.5 text-xs font-medium text-[#DC2626]">
            {fieldError}
          </p>
        ) : null}
      </div>

      <div>
        <span className="mb-2 block text-sm font-medium text-[#0F172A]">
          Role type preference
        </span>
        <div className="flex flex-wrap gap-2">
          {NEWSLETTER_ROLE_OPTIONS.map((option) => {
            const active = rolePreference === option.key;
            return (
              <button
                key={option.key}
                type="button"
                aria-pressed={active}
                onClick={() => setRolePreference(option.key)}
                className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                  active
                    ? "border-[#4F46E5] bg-[#4F46E5] text-white"
                    : "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:border-[#CBD5E1] hover:text-[#0F172A]"
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <Input
        id={emailInputId}
        name="email"
        type="email"
        label="Email address"
        placeholder="you@college.edu"
        autoComplete="email"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          if (emailError) setEmailError(undefined);
          if (serverError) setServerError(undefined);
        }}
        error={emailError}
        leadingIcon={<Mail className="h-4 w-4" />}
        required
      />

      {serverError ? (
        <p
          role="alert"
          className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#DC2626]"
        >
          {serverError}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <p className="inline-flex items-center gap-1.5 text-xs text-[#475569]">
          <Sparkles aria-hidden="true" className="h-3.5 w-3.5 text-[#4F46E5]" />
          <span>Only relevant openings. Unsubscribe anytime.</span>
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {showWhatsAppLink ? (
            <a
              href={SITE_CONFIG.whatsappChannelUrl}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonStyles({ variant: "softSuccess", size: "sm" })}
            >
              <MessageCircle aria-hidden="true" className="h-3.5 w-3.5" />
              <span>WhatsApp Channel</span>
            </a>
          ) : null}
          {secondaryAction}
          <Button
            type="submit"
            variant="primary"
            size="md"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Subscribing..." : submitLabel}
          </Button>
        </div>
      </div>
    </form>
  );
}
