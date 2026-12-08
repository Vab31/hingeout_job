"use client";

import { Bell, Check, CheckCircle2, Mail, Sparkles } from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Modal } from "@/components/ui/Modal";
import type { JobCategory } from "@/lib/jobs-meta";
import {
  getDefaultNewsletterField,
  NEWSLETTER_FIELD_MAP,
  NEWSLETTER_FIELD_OPTIONS,
  NEWSLETTER_ROLE_OPTIONS,
  type NewsletterFieldKey,
  type NewsletterRolePreference,
} from "@/lib/newsletter";

const SUBSCRIBED_KEY = "hingeout_newsletter_subscribed_v1";
const DISMISSED_AT_KEY = "hingeout_newsletter_dismissed_at_v1";
const DISMISS_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000;
const AUTO_OPEN_DELAY_MS = 6000;
const SUBSCRIBED_CHANGE_EVENT = "hingeout-newsletter-subscribed";

interface JobNewsletterPromptProps {
  jobSlug: string;
  jobTitle: string;
  company: string;
  category: JobCategory;
}

function readLocalFlag(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeLocalFlag(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
}

function subscribeToSubscribedFlag(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(SUBSCRIBED_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(SUBSCRIBED_CHANGE_EVENT, callback);
  };
}

function getSubscribedSnapshot(): boolean {
  return readLocalFlag(SUBSCRIBED_KEY) === "1";
}

function getSubscribedServerSnapshot(): boolean {
  return false;
}

export function JobNewsletterPrompt({
  jobSlug,
  jobTitle,
  company,
  category,
}: JobNewsletterPromptProps) {
  const defaultField = useMemo(
    () => getDefaultNewsletterField(category, jobTitle),
    [category, jobTitle],
  );

  const alreadySubscribed = useSyncExternalStore(
    subscribeToSubscribedFlag,
    getSubscribedSnapshot,
    getSubscribedServerSnapshot,
  );

  const [open, setOpen] = useState(false);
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

  const hasAutoPromptedRef = useRef(false);

  useEffect(() => {
    if (alreadySubscribed || hasAutoPromptedRef.current) return;

    const dismissedRaw = readLocalFlag(DISMISSED_AT_KEY);
    if (dismissedRaw) {
      const dismissedAt = Number(dismissedRaw);
      if (
        Number.isFinite(dismissedAt) &&
        Date.now() - dismissedAt < DISMISS_COOLDOWN_MS
      ) {
        return;
      }
    }

    const triggerOnce = () => {
      if (hasAutoPromptedRef.current) return;
      hasAutoPromptedRef.current = true;
      setOpen(true);
    };

    const timer = window.setTimeout(triggerOnce, AUTO_OPEN_DELAY_MS);

    const handleScroll = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      if (scrollable <= 0) return;
      if (window.scrollY / scrollable >= 0.35) {
        triggerOnce();
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [alreadySubscribed, jobSlug]);

  const handleClose = useCallback(() => {
    setOpen(false);
    if (!submittedMessage && readLocalFlag(SUBSCRIBED_KEY) !== "1") {
      writeLocalFlag(DISMISSED_AT_KEY, String(Date.now()));
    }
  }, [submittedMessage]);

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
          sourceJobSlug: jobSlug,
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

      writeLocalFlag(SUBSCRIBED_KEY, "1");
      window.dispatchEvent(new Event(SUBSCRIBED_CHANGE_EVENT));
      const confirmation =
        payload.message ||
        "Subscribed! You'll get new matching openings in your inbox.";
      setSubmittedMessage(confirmation);
    } catch {
      setServerError("Network error while subscribing. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const defaultFieldOption = NEWSLETTER_FIELD_MAP[defaultField];

  return (
    <>
      {/* Sidebar trigger card so visitors can also subscribe/update fields manually anytime */}
      <section className="rounded-2xl border border-[#E2E8F0] bg-gradient-to-b from-[#EEF2FF]/70 to-white p-6 shadow-xs">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
          <Bell aria-hidden="true" className="h-3.5 w-3.5" />
          <span>Job Alerts Newsletter</span>
        </div>
        <h2 className="mt-2 text-base font-semibold text-[#0F172A]">
          Get {defaultFieldOption.shortLabel} &amp; fresher alerts
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-[#475569]">
          Receive new verified internships and off-campus drives across Tech,
          Finance, and Non-Tech roles directly in your inbox.
        </p>
        <div className="mt-4">
          <Button
            variant={alreadySubscribed ? "softSuccess" : "softPrimary"}
            size="sm"
            fullWidth
            onClick={() => {
              hasAutoPromptedRef.current = true;
              setSubmittedMessage(null);
              setOpen(true);
            }}
          >
            <Mail aria-hidden="true" className="h-3.5 w-3.5" />
            <span>
              {alreadySubscribed
                ? "Update alert preferences"
                : "Subscribe for job updates"}
            </span>
          </Button>
        </div>
      </section>

      <Modal
        open={open}
        onClose={handleClose}
        title="Get fresh job alerts in your inbox"
        description={`Pick the career tracks you care about — starting with roles similar to ${jobTitle} at ${company}.`}
        maxWidthClass="max-w-lg"
      >
        {submittedMessage ? (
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
            <div className="mt-5 flex justify-center">
              <Button variant="primary" size="md" onClick={handleClose}>
                Back to job details
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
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
                  {allSelected ? "Reset to this role's field" : "Select all fields"}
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
              id="job-newsletter-email"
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

              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={handleClose}>
                  Maybe later
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  size="md"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? "Subscribing..." : "Notify me"}
                </Button>
              </div>
            </div>
          </form>
        )}
      </Modal>
    </>
  );
}
