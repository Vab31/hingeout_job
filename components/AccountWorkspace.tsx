"use client";

import {
  ArrowUpRight,
  Bookmark,
  Briefcase,
  Check,
  GraduationCap,
  LogOut,
  Save,
  Sparkles,
  Trash2,
  User,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { AUTH_CHANGE_EVENT } from "@/components/AuthForm";
import { TrackedApplyLink } from "@/components/TrackedApplyLink";
import { Badge } from "@/components/ui/Badge";
import { Button, buttonStyles } from "@/components/ui/Button";
import { CompanyAvatar } from "@/components/ui/CompanyAvatar";
import { EmptyState } from "@/components/ui/EmptyState";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { useToast } from "@/components/ui/Toast";
import { getJobBySlug, getSortedJobs, isJobExpired } from "@/data/jobs";
import type {
  ApplicationStatus,
  PublicUserProfile,
  TrackedJobApplication,
} from "@/lib/auth";
import { getJobCategory } from "@/lib/jobs-meta";
import {
  getDefaultNewsletterField,
  NEWSLETTER_FIELD_MAP,
  NEWSLETTER_FIELD_OPTIONS,
  NEWSLETTER_ROLE_OPTIONS,
  type NewsletterFieldKey,
  type NewsletterRolePreference,
} from "@/lib/newsletter";
import { replaceSavedSlugs } from "@/lib/saved-jobs";

interface AccountWorkspaceProps {
  initialUser: PublicUserProfile;
}

const STATUS_OPTIONS: ReadonlyArray<{ value: ApplicationStatus; label: string }> =
  [
    { value: "saved", label: "Saved" },
    { value: "applied", label: "Applied" },
    { value: "interviewing", label: "Interviewing" },
    { value: "offer", label: "Offer" },
  ];

export function AccountWorkspace({ initialUser }: AccountWorkspaceProps) {
  const router = useRouter();
  const { showToast } = useToast();

  const [user, setUser] = useState<PublicUserProfile>(initialUser);
  const [savedJobs, setSavedJobs] = useState<TrackedJobApplication[]>(
    initialUser.savedJobs,
  );
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      initialUser.savedJobs.map((item) => [item.slug, item.note || ""]),
    ),
  );
  const [busySlug, setBusySlug] = useState<string | null>(null);

  // Profile form state
  const [name, setName] = useState(initialUser.name);
  const [college, setCollege] = useState(initialUser.college);
  const [graduationYear, setGraduationYear] = useState(
    initialUser.graduationYear,
  );
  const [fields, setFields] = useState<NewsletterFieldKey[]>(
    initialUser.fields,
  );
  const [rolePreference, setRolePreference] =
    useState<NewsletterRolePreference>(initialUser.rolePreference);
  const [savingProfile, setSavingProfile] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  // Keep browser localStorage bookmarks in sync with account bookmarks.
  useEffect(() => {
    replaceSavedSlugs(savedJobs.map((item) => item.slug));
  }, [savedJobs]);

  const statusCounts = useMemo(() => {
    const counts: Record<ApplicationStatus, number> = {
      saved: 0,
      applied: 0,
      interviewing: 0,
      offer: 0,
    };
    for (const item of savedJobs) {
      counts[item.status] += 1;
    }
    return counts;
  }, [savedJobs]);

  const recommendedJobs = useMemo(() => {
    const savedSet = new Set(savedJobs.map((item) => item.slug));
    const fieldSet = new Set(fields);

    return getSortedJobs()
      .filter((job) => !isJobExpired(job) && !savedSet.has(job.slug))
      .filter((job) => {
        const category = getJobCategory(job);
        const mappedField = getDefaultNewsletterField(category, job.title);
        return fieldSet.has(mappedField);
      })
      .slice(0, 4);
  }, [fields, savedJobs]);

  const handleSaveOrUpdateJob = async (
    slug: string,
    status: ApplicationStatus,
    note: string,
  ) => {
    setBusySlug(slug);
    try {
      const res = await fetch("/api/account/jobs", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slug, status, note }),
      });
      const payload = (await res.json()) as {
        ok?: boolean;
        error?: string;
        savedJobs?: TrackedJobApplication[];
      };

      if (!res.ok || !payload.ok || !payload.savedJobs) {
        showToast({
          title: "Could not update job",
          description: payload.error || "Please try again.",
          tone: "error",
        });
        return;
      }

      setSavedJobs(payload.savedJobs);
      showToast({
        title: "Updated job tracker",
        description: `Marked as ${status}`,
        tone: "success",
      });
    } catch {
      showToast({
        title: "Network error",
        description: "Unable to save changes right now.",
        tone: "error",
      });
    } finally {
      setBusySlug(null);
    }
  };

  const handleRemoveJob = async (slug: string) => {
    setBusySlug(slug);
    try {
      const res = await fetch(
        `/api/account/jobs?slug=${encodeURIComponent(slug)}`,
        { method: "DELETE" },
      );
      const payload = (await res.json()) as {
        ok?: boolean;
        error?: string;
        savedJobs?: TrackedJobApplication[];
      };

      if (!res.ok || !payload.ok || !payload.savedJobs) {
        showToast({
          title: "Could not remove job",
          description: payload.error || "Please try again.",
          tone: "error",
        });
        return;
      }

      setSavedJobs(payload.savedJobs);
      showToast({
        title: "Removed from saved roles",
        tone: "info",
      });
    } catch {
      showToast({
        title: "Network error",
        description: "Unable to remove saved job.",
        tone: "error",
      });
    } finally {
      setBusySlug(null);
    }
  };

  const toggleField = (fieldKey: NewsletterFieldKey) => {
    setFields((prev) =>
      prev.includes(fieldKey)
        ? prev.filter((item) => item !== fieldKey)
        : [...prev, fieldKey],
    );
  };

  const handleSaveProfile = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    if (name.trim().length < 2) {
      showToast({
        title: "Invalid name",
        description: "Please enter your full name.",
        tone: "error",
      });
      return;
    }
    if (fields.length === 0) {
      showToast({
        title: "Select a field",
        description: "Choose at least one career field for job recommendations.",
        tone: "error",
      });
      return;
    }

    setSavingProfile(true);
    try {
      const res = await fetch("/api/account", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          college: college.trim(),
          graduationYear: graduationYear.trim(),
          fields,
          rolePreference,
          syncNewsletter: true,
        }),
      });
      const payload = (await res.json()) as {
        ok?: boolean;
        error?: string;
        user?: PublicUserProfile;
      };

      if (!res.ok || !payload.ok || !payload.user) {
        showToast({
          title: "Could not save preferences",
          description: payload.error || "Please try again.",
          tone: "error",
        });
        return;
      }

      setUser(payload.user);
      window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
      showToast({
        title: "Preferences saved",
        description: "Your profile and field alerts are up to date.",
        tone: "success",
      });
    } catch {
      showToast({
        title: "Network error",
        description: "Unable to reach the server right now.",
        tone: "error",
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      window.dispatchEvent(new Event(AUTH_CHANGE_EVENT));
      router.push("/");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-[#4F46E5]">
            <User aria-hidden="true" className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[#0F172A] sm:text-2xl">
              Welcome, {user.name}
            </h1>
            <p className="text-sm text-[#475569]">
              {user.email}
              {user.college ? ` • ${user.college}` : ""}
              {user.graduationYear ? ` (${user.graduationYear})` : ""}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/jobs"
            className={buttonStyles({ variant: "outline", size: "sm" })}
          >
            Browse Jobs
          </Link>
          <Button
            variant="ghost"
            size="sm"
            onClick={handleSignOut}
            disabled={signingOut}
          >
            <LogOut aria-hidden="true" className="h-4 w-4" />
            <span>{signingOut ? "Signing out..." : "Sign Out"}</span>
          </Button>
        </div>
      </div>

      {/* Tracker Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-[#475569]">Saved Roles</p>
          <p className="mt-1.5 text-2xl font-bold text-[#0F172A]">
            {savedJobs.length}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-[#475569]">Applied</p>
          <p className="mt-1.5 text-2xl font-bold text-[#4F46E5]">
            {statusCounts.applied}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-[#475569]">Interviewing</p>
          <p className="mt-1.5 text-2xl font-bold text-[#2563EB]">
            {statusCounts.interviewing}
          </p>
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
          <p className="text-xs font-medium text-[#475569]">Offers</p>
          <p className="mt-1.5 text-2xl font-bold text-[#16A34A]">
            {statusCounts.offer}
          </p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-3 lg:items-start">
        {/* Left 2 Columns: Saved Jobs & Application Tracker + Recommendations */}
        <div className="space-y-8 lg:col-span-2">
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="flex items-center gap-2 text-lg font-semibold text-[#0F172A]">
                  <Bookmark
                    aria-hidden="true"
                    className="h-4.5 w-4.5 text-[#4F46E5]"
                  />
                  Saved Jobs &amp; Application Tracker
                </h2>
                <p className="mt-1 text-xs text-[#475569]">
                  Synced to MongoDB across devices. Track your status and add
                  personal notes.
                </p>
              </div>
              <Badge variant="primary">{savedJobs.length} tracked</Badge>
            </div>

            {savedJobs.length > 0 ? (
              <div className="mt-5 space-y-4">
                {savedJobs.map((item) => {
                  const job = getJobBySlug(item.slug);
                  if (!job) return null;
                  const expired = isJobExpired(job);
                  const draftNote = noteDrafts[item.slug] ?? item.note ?? "";
                  const isBusy = busySlug === item.slug;

                  return (
                    <article
                      key={item.slug}
                      className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]/60 p-4"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <CompanyAvatar company={job.company} size="sm" />
                          <div>
                            <Link
                              href={`/jobs/${job.slug}`}
                              className="text-base font-semibold text-[#0F172A] hover:text-[#4F46E5]"
                            >
                              {job.title}
                            </Link>
                            <p className="text-xs font-medium text-[#475569]">
                              {job.company} • {job.location} • {job.type}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          {expired ? (
                            <Badge variant="neutral">Closed</Badge>
                          ) : (
                            <TrackedApplyLink
                              slug={job.slug}
                              href={job.applyUrl}
                              label={`Account Apply — ${job.title}`}
                              className={buttonStyles({
                                variant: "primary",
                                size: "sm",
                              })}
                            >
                              <span>Apply</span>
                              <ArrowUpRight
                                aria-hidden="true"
                                className="h-3.5 w-3.5"
                              />
                            </TrackedApplyLink>
                          )}
                          <button
                            type="button"
                            onClick={() => handleRemoveJob(item.slug)}
                            disabled={isBusy}
                            aria-label={`Remove ${job.title} from saved jobs`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[#E2E8F0] bg-white text-[#475569] transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                          >
                            <Trash2 aria-hidden="true" className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <div className="mt-4 grid gap-3 sm:grid-cols-[180px_1fr_auto] sm:items-end">
                        <Select
                          id={`status-${item.slug}`}
                          label="Status"
                          value={item.status}
                          disabled={isBusy}
                          onChange={(e) =>
                            handleSaveOrUpdateJob(
                              item.slug,
                              e.target.value as ApplicationStatus,
                              draftNote,
                            )
                          }
                        >
                          {STATUS_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </Select>

                        <Input
                          id={`note-${item.slug}`}
                          label="Personal note"
                          placeholder="e.g. Applied on portal, referral sent"
                          value={draftNote}
                          onChange={(e) =>
                            setNoteDrafts((prev) => ({
                              ...prev,
                              [item.slug]: e.target.value,
                            }))
                          }
                        />

                        <Button
                          variant="outline"
                          size="md"
                          disabled={isBusy}
                          onClick={() =>
                            handleSaveOrUpdateJob(
                              item.slug,
                              item.status,
                              draftNote,
                            )
                          }
                        >
                          <Save aria-hidden="true" className="h-4 w-4" />
                          <span>Save note</span>
                        </Button>
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <div className="mt-5">
                <EmptyState
                  icon={<Briefcase className="h-5 w-5" />}
                  title="No saved roles yet"
                  description="Click Save role on any job or internship to bookmark it to your account and track your application status."
                  action={
                    <Link
                      href="/jobs"
                      className={buttonStyles({ variant: "primary", size: "sm" })}
                    >
                      Explore open roles
                    </Link>
                  }
                />
              </div>
            )}
          </section>

          {/* Personalized Job Recommendations */}
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="flex items-center gap-2 text-lg font-semibold text-[#0F172A]">
                  <Sparkles
                    aria-hidden="true"
                    className="h-4.5 w-4.5 text-[#4F46E5]"
                  />
                  Recommended for Your Fields
                </h2>
                <p className="mt-1 text-xs text-[#475569]">
                  Active openings matching:{" "}
                  {fields
                    .map((key) => NEWSLETTER_FIELD_MAP[key]?.shortLabel ?? key)
                    .join(", ")}
                </p>
              </div>
              <Link
                href="/jobs"
                className="text-xs font-semibold text-[#4F46E5] hover:text-[#4338CA]"
              >
                View all jobs →
              </Link>
            </div>

            {recommendedJobs.length > 0 ? (
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {recommendedJobs.map((job) => (
                  <div
                    key={job.slug}
                    className="flex flex-col justify-between rounded-xl border border-[#E2E8F0] bg-[#F8FAFC]/50 p-4"
                  >
                    <div>
                      <p className="text-xs font-semibold text-[#4F46E5]">
                        {job.company}
                      </p>
                      <Link
                        href={`/jobs/${job.slug}`}
                        className="mt-1 block text-sm font-semibold text-[#0F172A] hover:text-[#4F46E5]"
                      >
                        {job.title}
                      </Link>
                      <p className="mt-1 text-xs text-[#475569]">
                        {job.location} • {job.type}
                      </p>
                    </div>
                    <div className="mt-3 flex items-center gap-2">
                      <Button
                        variant="softPrimary"
                        size="sm"
                        disabled={busySlug === job.slug}
                        onClick={() =>
                          handleSaveOrUpdateJob(job.slug, "saved", "")
                        }
                      >
                        <Bookmark aria-hidden="true" className="h-3.5 w-3.5" />
                        <span>Save</span>
                      </Button>
                      <Link
                        href={`/jobs/${job.slug}`}
                        className={buttonStyles({
                          variant: "outline",
                          size: "sm",
                        })}
                      >
                        Details
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-4 rounded-xl border border-[#F1F5F9] bg-[#F8FAFC] p-4 text-sm text-[#475569]">
                You&apos;ve saved all current active listings in your selected
                fields! Check back soon or add more fields on the right.
              </p>
            )}
          </section>
        </div>

        {/* Right Column: Profile & Job Alert Fields */}
        <aside className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
          <h2 className="text-base font-semibold text-[#0F172A]">
            Profile &amp; Alert Preferences
          </h2>
          <p className="mt-1 text-xs leading-relaxed text-[#475569]">
            Update your college details and which career tracks you want email
            job updates for.
          </p>

          <form onSubmit={handleSaveProfile} className="mt-5 space-y-4">
            <Input
              id="profile-name"
              label="Full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              leadingIcon={<User className="h-4 w-4" />}
              required
            />

            <Input
              id="profile-college"
              label="College / University"
              placeholder="e.g. Pune Institute of Computer Technology"
              value={college}
              onChange={(e) => setCollege(e.target.value)}
              leadingIcon={<GraduationCap className="h-4 w-4" />}
            />

            <Input
              id="profile-grad-year"
              label="Graduation year"
              placeholder="e.g. 2026"
              value={graduationYear}
              onChange={(e) => setGraduationYear(e.target.value)}
            />

            <div>
              <span className="mb-2 block text-sm font-medium text-[#0F172A]">
                Career fields (Tech / Finance / Non-Tech)
              </span>
              <div className="space-y-2">
                {NEWSLETTER_FIELD_OPTIONS.map((option) => {
                  const selected = fields.includes(option.key);
                  return (
                    <button
                      key={option.key}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => toggleField(option.key)}
                      className={`flex w-full items-center gap-2.5 rounded-xl border p-2.5 text-left transition-colors ${
                        selected
                          ? "border-[#4F46E5] bg-[#EEF2FF]/75 text-[#0F172A]"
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
                      <span>
                        <span className="block text-xs font-semibold text-[#0F172A]">
                          {option.label}
                        </span>
                        <span className="block text-[11px] text-[#475569]">
                          {option.hint}
                        </span>
                      </span>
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

            <Button
              type="submit"
              variant="primary"
              size="md"
              fullWidth
              disabled={savingProfile}
            >
              <Save aria-hidden="true" className="h-4 w-4" />
              <span>
                {savingProfile ? "Saving..." : "Save profile & preferences"}
              </span>
            </Button>
          </form>
        </aside>
      </div>
    </div>
  );
}
