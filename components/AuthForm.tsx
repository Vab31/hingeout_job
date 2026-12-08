"use client";

import {
  ArrowRight,
  Check,
  GraduationCap,
  Lock,
  Mail,
  User,
} from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import type { PublicUserProfile } from "@/lib/auth";
import {
  NEWSLETTER_FIELD_OPTIONS,
  NEWSLETTER_ROLE_OPTIONS,
  type NewsletterFieldKey,
  type NewsletterRolePreference,
} from "@/lib/newsletter";
import { readSavedSlugs, replaceSavedSlugs } from "@/lib/saved-jobs";

type AuthMode = "login" | "register";

export const AUTH_CHANGE_EVENT = "hingeout:auth-changed";

export function AuthForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialMode: AuthMode =
    searchParams.get("mode") === "register" ? "register" : "login";
  const nextRaw = searchParams.get("next") || "/account";
  const nextPath =
    nextRaw.startsWith("/") && !nextRaw.startsWith("//") ? nextRaw : "/account";

  const [mode, setMode] = useState<AuthMode>(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [college, setCollege] = useState("");
  const [graduationYear, setGraduationYear] = useState("");
  const [fields, setFields] = useState<NewsletterFieldKey[]>(["tech"]);
  const [rolePreference, setRolePreference] =
    useState<NewsletterRolePreference>("both");
  const [subscribeAlerts, setSubscribeAlerts] = useState(true);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleField = (fieldKey: NewsletterFieldKey) => {
    setError(null);
    setFields((prev) =>
      prev.includes(fieldKey)
        ? prev.filter((item) => item !== fieldKey)
        : [...prev, fieldKey],
    );
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (mode === "register") {
      if (name.trim().length < 2) {
        setError("Please enter your full name.");
        return;
      }
      if (password.length < 8) {
        setError("Password must be at least 8 characters.");
        return;
      }
      if (fields.length === 0) {
        setError("Please select at least one career field.");
        return;
      }
    } else if (!password) {
      setError("Please enter your password.");
      return;
    }

    setPending(true);
    try {
      const endpoint =
        mode === "register" ? "/api/auth/register" : "/api/auth/login";
      const localSavedSlugs = readSavedSlugs();

      const body =
        mode === "register"
          ? {
              name: name.trim(),
              email: trimmedEmail,
              password,
              college: college.trim(),
              graduationYear: graduationYear.trim(),
              fields,
              rolePreference,
              subscribeAlerts,
              localSavedSlugs,
            }
          : {
              email: trimmedEmail,
              password,
              localSavedSlugs,
            };

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const payload = (await res.json()) as {
        ok?: boolean;
        error?: string;
        user?: PublicUserProfile;
      };

      if (!res.ok || !payload.ok || !payload.user) {
        setError(payload.error || "Unable to sign in right now.");
        return;
      }

      replaceSavedSlugs(payload.user.savedJobs.map((item) => item.slug));
      window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
      router.push(nextPath);
      router.refresh();
    } catch {
      setError("Network error while connecting. Please try again.");
    } finally {
      setPending(false);
    }
  };

  return (
    <div className="mx-auto max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8">
      <div
        role="tablist"
        aria-label="Account access"
        className="grid grid-cols-2 gap-1 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-1"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mode === "login"}
          onClick={() => {
            setMode("login");
            setError(null);
          }}
          className={`min-h-9 rounded-lg text-sm font-semibold transition-colors ${
            mode === "login"
              ? "bg-white text-[#0F172A] shadow-xs"
              : "text-[#475569] hover:text-[#0F172A]"
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "register"}
          onClick={() => {
            setMode("register");
            setError(null);
          }}
          className={`min-h-9 rounded-lg text-sm font-semibold transition-colors ${
            mode === "register"
              ? "bg-white text-[#0F172A] shadow-xs"
              : "text-[#475569] hover:text-[#0F172A]"
          }`}
        >
          Create Account
        </button>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        {mode === "register" ? (
          <Input
            id="auth-name"
            name="name"
            type="text"
            label="Full name"
            placeholder="Aarav Sharma"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            leadingIcon={<User className="h-4 w-4" />}
            required
          />
        ) : null}

        <Input
          id="auth-email"
          name="email"
          type="email"
          label="Email address"
          placeholder="you@college.edu"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          leadingIcon={<Mail className="h-4 w-4" />}
          required
        />

        <Input
          id="auth-password"
          name="password"
          type="password"
          label="Password"
          placeholder={
            mode === "register" ? "At least 8 characters" : "Enter your password"
          }
          autoComplete={
            mode === "register" ? "new-password" : "current-password"
          }
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          leadingIcon={<Lock className="h-4 w-4" />}
          required
        />

        {mode === "register" ? (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              <Input
                id="auth-college"
                name="college"
                type="text"
                label="College (optional)"
                placeholder="IIT / NIT / University"
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                leadingIcon={<GraduationCap className="h-4 w-4" />}
              />
              <Input
                id="auth-grad-year"
                name="graduationYear"
                type="text"
                label="Grad year (optional)"
                placeholder="2026 / 2027"
                value={graduationYear}
                onChange={(e) => setGraduationYear(e.target.value)}
              />
            </div>

            <div>
              <span className="mb-2 block text-sm font-medium text-[#0F172A]">
                Preferred field(s)
              </span>
              <div className="grid grid-cols-2 gap-2">
                {NEWSLETTER_FIELD_OPTIONS.map((option) => {
                  const selected = fields.includes(option.key);
                  return (
                    <button
                      key={option.key}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleField(option.key)}
                      className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-left text-xs font-semibold transition-colors ${
                        selected
                          ? "border-[#4F46E5] bg-[#EEF2FF]/80 text-[#0F172A]"
                          : "border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC]"
                      }`}
                    >
                      <span
                        className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
                          selected
                            ? "border-[#4F46E5] bg-[#4F46E5] text-white"
                            : "border-[#CBD5E1] bg-white"
                        }`}
                      >
                        {selected ? (
                          <Check aria-hidden="true" className="h-3 w-3" />
                        ) : null}
                      </span>
                      <span className="truncate">{option.shortLabel}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <span className="mb-2 block text-sm font-medium text-[#0F172A]">
                Role type
              </span>
              <div className="flex flex-wrap gap-1.5">
                {NEWSLETTER_ROLE_OPTIONS.map((option) => {
                  const active = rolePreference === option.key;
                  return (
                    <button
                      key={option.key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setRolePreference(option.key)}
                      className={`rounded-full border px-3 py-1 text-xs font-semibold transition-colors ${
                        active
                          ? "border-[#4F46E5] bg-[#4F46E5] text-white"
                          : "border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:text-[#0F172A]"
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-xs text-[#475569]">
              <input
                type="checkbox"
                checked={subscribeAlerts}
                onChange={(e) => setSubscribeAlerts(e.target.checked)}
                className="h-4 w-4 rounded border-[#CBD5E1] text-[#4F46E5] focus:ring-[#4F46E5]"
              />
              <span>Send me email alerts for matching jobs in my field</span>
            </label>
          </>
        ) : null}

        {error ? (
          <p
            role="alert"
            className="rounded-xl border border-[#FECACA] bg-[#FEF2F2] px-3.5 py-2.5 text-xs font-medium text-[#DC2626]"
          >
            {error}
          </p>
        ) : null}

        <Button
          type="submit"
          variant="primary"
          size="md"
          fullWidth
          disabled={pending}
        >
          <span>
            {pending
              ? mode === "register"
                ? "Creating account..."
                : "Signing in..."
              : mode === "register"
                ? "Create account & continue"
                : "Sign in"}
          </span>
          <ArrowRight aria-hidden="true" className="h-4 w-4" />
        </Button>
      </form>

      <div className="mt-5 border-t border-[#F1F5F9] pt-4 text-center text-xs text-[#475569]">
        Are you the site admin?{" "}
        <Link
          href="/dashboard"
          className="font-semibold text-[#4F46E5] hover:text-[#4338CA]"
        >
          Open analytics dashboard
        </Link>
      </div>
    </div>
  );
}
