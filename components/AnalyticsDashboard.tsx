"use client";

import {
  Activity,
  BarChart3,
  ExternalLink,
  Eye,
  Lock,
  LogOut,
  Mail,
  MousePointerClick,
  RefreshCw,
  Share2,
  UserPlus,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Skeleton } from "@/components/ui/Skeleton";
import type { AnalyticsSummary, TimeframeKey } from "@/lib/analytics";
import type {
  EarlyAccessSignupsSummary,
  NewsletterSubscribersSummary,
} from "@/lib/mongodb";
import {
  NEWSLETTER_FIELD_MAP,
  NEWSLETTER_FIELD_OPTIONS,
} from "@/lib/newsletter";

interface AnalyticsApiResponse {
  ok: boolean;
  locked?: boolean;
  misconfigured?: boolean;
  error?: string;
  source?: "mongodb" | "google_sheet" | "local";
  needsWebhookSetup?: boolean;
  needsDoGetSetup?: boolean;
  summary?: AnalyticsSummary;
  signupsSummary?: EarlyAccessSignupsSummary | null;
  newsletterSummary?: NewsletterSubscribersSummary | null;
}

const TIMEFRAMES: Array<{ key: TimeframeKey; label: string }> = [
  { key: "7d", label: "Last 7 days" },
  { key: "30d", label: "Last 30 days" },
  { key: "all", label: "All time" },
];

export function AnalyticsDashboard() {
  const [timeframe, setTimeframe] = useState<TimeframeKey>("30d");
  const [loading, setLoading] = useState(true);
  const [authRequired, setAuthRequired] = useState(false);
  const [misconfigured, setMisconfigured] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<AnalyticsApiResponse | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loginPending, setLoginPending] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const fetchAnalytics = useCallback(
    async (range: TimeframeKey, silent = false) => {
      if (!silent) setLoading(true);
      setError(null);

      try {
        const res = await fetch(`/api/analytics?range=${range}`, {
          cache: "no-store",
        });
        const payload = (await res.json()) as AnalyticsApiResponse;

        if (res.status === 401 || payload.locked) {
          setAuthRequired(true);
          setMisconfigured(Boolean(payload.misconfigured));
          setData(null);
          return;
        }

        if (!res.ok || !payload.ok) {
          setError(payload.error || "Failed to load analytics.");
          return;
        }

        setAuthRequired(false);
        setData(payload);
      } catch {
        setError("Network error while loading analytics.");
      } finally {
        if (!silent) setLoading(false);
      }
    },
    [],
  );

  useEffect(() => {
    let active = true;

    async function loadInitial() {
      try {
        const res = await fetch(`/api/analytics?range=${timeframe}`, {
          cache: "no-store",
        });
        const payload = (await res.json()) as AnalyticsApiResponse;
        if (!active) return;

        if (res.status === 401 || payload.locked) {
          setAuthRequired(true);
          setMisconfigured(Boolean(payload.misconfigured));
          setData(null);
          return;
        }

        if (!res.ok || !payload.ok) {
          setError(payload.error || "Failed to load analytics.");
          return;
        }

        setAuthRequired(false);
        setData(payload);
      } catch {
        if (active) {
          setError("Network error while loading analytics.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void loadInitial();
    return () => {
      active = false;
    };
  }, [timeframe]);

  useEffect(() => {
    if (!autoRefresh || authRequired) return;
    const interval = setInterval(() => {
      void fetchAnalytics(timeframe, true);
    }, 15000);
    return () => clearInterval(interval);
  }, [autoRefresh, authRequired, fetchAnalytics, timeframe]);

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoginPending(true);
    setLoginError(null);

    try {
      const res = await fetch("/api/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const payload = (await res.json()) as { error?: string; ok?: boolean };
      if (!res.ok || !payload.ok) {
        setLoginError(payload.error || "Sign in failed.");
        return;
      }

      setPassword("");
      await fetchAnalytics(timeframe);
    } catch {
      setLoginError("Unable to reach authentication service.");
    } finally {
      setLoginPending(false);
    }
  }

  async function handleSignOut() {
    await fetch("/api/analytics", { method: "DELETE" });
    setAuthRequired(true);
    setData(null);
  }

  if (loading && !data && !authRequired) {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div
              key={idx}
              className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs"
            >
              <Skeleton className="h-4 w-24" />
              <Skeleton className="mt-3 h-8 w-20" />
            </div>
          ))}
        </div>
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
          <Skeleton className="h-48 w-full" />
        </div>
      </div>
    );
  }

  if (authRequired) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs sm:p-8">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-50 text-[#4F46E5]">
          <Lock aria-hidden="true" className="h-5 w-5" />
        </div>

        <h2 className="mt-4 text-xl font-semibold text-[#0F172A]">
          Sign in to Visitor Dashboard
        </h2>
        <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
          Enter your administrator credentials to view live traffic, job views, and
          external apply metrics.
        </p>

        {misconfigured ? (
          <div
            role="status"
            className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs font-medium text-[#D97706]"
          >
            Dashboard credentials are not configured. Set{" "}
            <code>DASHBOARD_PASSWORD</code> in environment variables.
          </div>
        ) : null}

        <form onSubmit={handleLogin} className="mt-6 space-y-4">
          <Input
            id="dash-username"
            name="username"
            type="email"
            label="Admin email"
            placeholder="admin@hingeout.com"
            required
            autoComplete="username"
            value={username}
            onChange={(event) => setUsername(event.target.value)}
          />

          <Input
            id="dash-password"
            name="password"
            type="password"
            label="Password"
            placeholder="••••••••"
            required
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />

          {loginError ? (
            <p
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-[#DC2626]"
            >
              {loginError}
            </p>
          ) : null}

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            disabled={loginPending || misconfigured}
          >
            {loginPending ? "Signing in..." : "Sign In"}
          </Button>
        </form>
      </div>
    );
  }

  const summary = data?.summary;
  const maxDailyVisits = Math.max(
    1,
    ...(summary?.dailySeries.map((point) => point.visits) ?? [1]),
  );

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          {TIMEFRAMES.map((item) => (
            <Button
              key={item.key}
              variant={timeframe === item.key ? "primary" : "outline"}
              size="sm"
              onClick={() => setTimeframe(item.key)}
            >
              {item.label}
            </Button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant={autoRefresh ? "softSuccess" : "outline"}
            size="sm"
            onClick={() => setAutoRefresh((prev) => !prev)}
          >
            <Activity aria-hidden="true" className="h-3.5 w-3.5" />
            <span>{autoRefresh ? "Live 15s" : "Paused"}</span>
          </Button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => void fetchAnalytics(timeframe)}
          >
            <RefreshCw aria-hidden="true" className="h-3.5 w-3.5" />
            <span>Refresh</span>
          </Button>

          <Button variant="ghost" size="sm" onClick={handleSignOut}>
            <LogOut aria-hidden="true" className="h-3.5 w-3.5" />
            <span>Sign out</span>
          </Button>
        </div>
      </div>

      {error ? (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-red-50 p-4 text-sm font-medium text-[#DC2626]"
        >
          {error}
        </div>
      ) : null}

      {data?.needsWebhookSetup || data?.needsDoGetSetup ? (
        <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4 text-xs leading-relaxed text-[#92400E]">
          {data.needsWebhookSetup
            ? "Showing local in-memory buffer. Configure GOOGLE_SHEET_TRACKING_WEBHOOK_URL for persistent historical tracking."
            : "Showing local buffer fallback because the tracking sheet doGet endpoint returned non-JSON."}
        </div>
      ) : null}

      {summary ? (
        <>
          {/* Live Visitors Banner */}
          <div className="flex flex-col gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#16A34A]">
                <Activity aria-hidden="true" className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#16A34A]">
                  Live in last {summary.liveNow.windowMinutes}m
                </p>
                <p className="text-xl font-bold text-[#0F172A]">
                  {summary.liveNow.activeVisitors}{" "}
                  {summary.liveNow.activeVisitors === 1
                    ? "active visitor"
                    : "active visitors"}
                </p>
              </div>
            </div>

            {summary.liveNow.activePages.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {summary.liveNow.activePages.slice(0, 4).map((page) => (
                  <Badge key={page.path} variant="neutral">
                    {page.path} ({page.visitors})
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-xs text-[#94A3B8]">
                No active paths recorded in the current window
              </p>
            )}
          </div>

          {/* 5 KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between text-xs font-medium text-[#475569]">
                <span>Total Page Visits</span>
                <Eye aria-hidden="true" className="h-4 w-4 text-[#4F46E5]" />
              </div>
              <p className="mt-2.5 text-2xl font-bold text-[#0F172A]">
                {summary.totalVisits.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-[#94A3B8]">
                Jobs index: {summary.jobsIndexVisits} • Detail: {summary.jobDetailVisits}
              </p>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between text-xs font-medium text-[#475569]">
                <span>Unique Visitors</span>
                <Users aria-hidden="true" className="h-4 w-4 text-[#2563EB]" />
              </div>
              <p className="mt-2.5 text-2xl font-bold text-[#0F172A]">
                {summary.uniqueVisitors !== null
                  ? summary.uniqueVisitors.toLocaleString()
                  : "—"}
              </p>
              <p className="mt-1 text-xs text-[#94A3B8]">
                Deduplicated by visitor ID
              </p>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between text-xs font-medium text-[#475569]">
                <span>Apply Clicks</span>
                <MousePointerClick
                  aria-hidden="true"
                  className="h-4 w-4 text-[#16A34A]"
                />
              </div>
              <p className="mt-2.5 text-2xl font-bold text-[#0F172A]">
                {summary.applyClicks.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-[#16A34A]">
                {summary.applyRatePct.toFixed(1)}% apply rate on job views
              </p>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs">
              <div className="flex items-center justify-between text-xs font-medium text-[#475569]">
                <span>Share Actions</span>
                <Share2 aria-hidden="true" className="h-4 w-4 text-[#D97706]" />
              </div>
              <p className="mt-2.5 text-2xl font-bold text-[#0F172A]">
                {summary.shareClicks.toLocaleString()}
              </p>
              <p className="mt-1 text-xs text-[#94A3B8]">
                Copy caption &amp; LinkedIn shares
              </p>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-5 shadow-xs sm:col-span-2 lg:col-span-1">
              <div className="flex items-center justify-between text-xs font-medium text-[#475569]">
                <span>Job Alert Signups</span>
                <UserPlus aria-hidden="true" className="h-4 w-4 text-[#4F46E5]" />
              </div>
              <p className="mt-2.5 text-2xl font-bold text-[#0F172A]">
                {data?.signupsSummary
                  ? data.signupsSummary.totalSignups.toLocaleString()
                  : "—"}
              </p>
              <p className="mt-1 text-xs text-[#94A3B8]">
                Stored in MongoDB Atlas
              </p>
            </div>
          </div>

          {/* Daily Visits & Traffic Sources */}
          <div className="grid gap-6 lg:grid-cols-12">
            <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs lg:col-span-8">
              <div className="flex items-center justify-between">
                <h2 className="flex items-center gap-2 text-base font-semibold text-[#0F172A]">
                  <BarChart3 aria-hidden="true" className="h-4 w-4 text-[#4F46E5]" />
                  Daily traffic &amp; apply clicks
                </h2>
                <span className="text-xs text-[#94A3B8]">
                  {summary.dailySeries.length} days
                </span>
              </div>

              {summary.dailySeries.length > 0 ? (
                <div className="mt-6 flex h-48 items-end gap-1.5 overflow-x-auto pb-2">
                  {summary.dailySeries.slice(-21).map((point) => {
                    const heightPct = Math.max(
                      6,
                      Math.round((point.visits / maxDailyVisits) * 100),
                    );
                    return (
                      <div
                        key={point.date}
                        className="group flex min-w-6 flex-1 flex-col items-center gap-1.5"
                        title={`${point.date}: ${point.visits} visits, ${point.applyClicks} applies`}
                      >
                        <div className="flex h-36 w-full items-end rounded-t-md bg-[#F1F5F9] p-0.5">
                          <div
                            style={{ height: `${heightPct}%` }}
                            className="w-full rounded-sm bg-[#4F46E5] transition-all group-hover:bg-[#4338CA]"
                          />
                        </div>
                        <span className="text-[10px] text-[#94A3B8]">
                          {point.date.slice(5)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="mt-6 text-sm text-[#475569]">
                  No daily points recorded yet for this timeframe.
                </p>
              )}
            </section>

            <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs lg:col-span-4">
              <h2 className="text-base font-semibold text-[#0F172A]">
                Top traffic sources
              </h2>
              <div className="mt-4 space-y-3">
                {summary.topSources.length > 0 ? (
                  summary.topSources.slice(0, 6).map((row) => (
                    <div
                      key={row.source}
                      className="flex items-center justify-between rounded-xl border border-[#F1F5F9] bg-[#F8FAFC] px-3.5 py-2.5 text-sm"
                    >
                      <span className="truncate font-medium text-[#0F172A]">
                        {row.source || "Direct"}
                      </span>
                      <Badge variant="primary">{row.visits}</Badge>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-[#475569]">No referral data yet.</p>
                )}
              </div>
            </section>
          </div>

          {/* Top Pages Table */}
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
            <h2 className="text-base font-semibold text-[#0F172A]">
              Top pages &amp; job postings
            </h2>
            <div
              className="table-wrapper mt-4 rounded-xl border border-[#E2E8F0]"
              role="region"
              aria-label="Top pages breakdown"
              tabIndex={0}
            >
              <table className="responsive-table text-sm">
                <caption className="sr-only">
                  Breakdown of page views, unique visitors, apply clicks, and share clicks
                </caption>
                <thead className="bg-[#F1F5F9] text-left text-xs font-semibold uppercase tracking-wider text-[#475569]">
                  <tr>
                    <th className="px-4 py-3">Page</th>
                    <th className="px-4 py-3 text-right">Visits</th>
                    <th className="px-4 py-3 text-right">Unique</th>
                    <th className="px-4 py-3 text-right">Applies</th>
                    <th className="px-4 py-3 text-right">Shares</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] bg-white">
                  {summary.topPages.slice(0, 12).map((row) => (
                    <tr key={row.path} className="hover:bg-[#F8FAFC]">
                      <td data-label="Page" className="px-4 py-3">
                        <Link
                          href={row.path.startsWith("/") ? row.path : "/"}
                          className="font-medium text-[#4F46E5] hover:underline"
                        >
                          {row.title || row.path}
                        </Link>
                        <div className="text-xs text-[#94A3B8]">{row.path}</div>
                      </td>
                      <td
                        data-label="Visits"
                        className="px-4 py-3 text-right font-semibold text-[#0F172A]"
                      >
                        {row.visits}
                      </td>
                      <td
                        data-label="Unique"
                        className="px-4 py-3 text-right text-[#475569]"
                      >
                        {row.uniqueVisitors}
                      </td>
                      <td
                        data-label="Applies"
                        className="px-4 py-3 text-right font-medium text-[#16A34A]"
                      >
                        {row.applyClicks}
                      </td>
                      <td
                        data-label="Shares"
                        className="px-4 py-3 text-right text-[#475569]"
                      >
                        {row.shareClicks}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Recent Events Table */}
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
            <h2 className="text-base font-semibold text-[#0F172A]">
              Recent activity
            </h2>
            <div
              className="table-wrapper mt-4 rounded-xl border border-[#E2E8F0]"
              role="region"
              aria-label="Recent visitor events"
              tabIndex={0}
            >
              <table className="responsive-table text-sm">
                <caption className="sr-only">
                  Latest tracked page views, apply clicks, and share events
                </caption>
                <thead className="bg-[#F1F5F9] text-left text-xs font-semibold uppercase tracking-wider text-[#475569]">
                  <tr>
                    <th className="px-4 py-3">Event</th>
                    <th className="px-4 py-3">Role / Path</th>
                    <th className="px-4 py-3">Source</th>
                    <th className="px-4 py-3 text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0] bg-white">
                  {summary.recentEvents.slice(0, 15).map((item, index) => (
                    <tr
                      key={`${item.timestamp}-${item.path}-${index}`}
                      className="hover:bg-[#F8FAFC]"
                    >
                      <td data-label="Event" className="px-4 py-3">
                        <Badge
                          variant={
                            item.event === "job_apply_click"
                              ? "success"
                              : item.event === "job_share_click"
                                ? "warning"
                                : "neutral"
                          }
                        >
                          {item.event}
                        </Badge>
                      </td>
                      <td data-label="Role / Path" className="px-4 py-3 text-[#0F172A]">
                        <span className="font-medium">
                          {item.jobTitle || item.path || "/"}
                        </span>
                        {item.targetUrl ? (
                          <span className="ml-2 inline-flex items-center text-xs text-[#2563EB]">
                            <ExternalLink aria-hidden="true" className="h-3 w-3" />
                          </span>
                        ) : null}
                      </td>
                      <td data-label="Source" className="px-4 py-3 text-[#475569]">
                        {item.ref || item.referrer || "Direct"}
                      </td>
                      <td
                        data-label="Time"
                        className="px-4 py-3 text-right text-xs text-[#94A3B8]"
                      >
                        {item.timestamp
                          ? new Date(item.timestamp).toLocaleString()
                          : "—"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Subscribed Users (Job Updates Form Signups) */}
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 text-base font-semibold text-[#0F172A]">
                  <UserPlus aria-hidden="true" className="h-4 w-4 text-[#4F46E5]" />
                  Subscribed Users (Job Updates)
                </h2>
                <p className="mt-1 text-xs text-[#475569]">
                  Users who submitted the Job Updates form stored in{" "}
                  <code>hingeout.early_access_signups</code>.
                </p>
              </div>
              <Badge variant="primary">
                {data?.signupsSummary?.totalSignups ?? 0} total signups
              </Badge>
            </div>

            {data?.signupsSummary && data.signupsSummary.recentSignups.length > 0 ? (
              <div
                className="table-wrapper mt-4 rounded-xl border border-[#E2E8F0]"
                role="region"
                aria-label="Job updates subscribers"
                tabIndex={0}
              >
                <table className="responsive-table text-sm">
                  <caption className="sr-only">
                    Users subscribed through the Job Updates form
                  </caption>
                  <thead className="bg-[#F1F5F9] text-left text-xs font-semibold uppercase tracking-wider text-[#475569]">
                    <tr>
                      <th className="px-4 py-3">Name</th>
                      <th className="px-4 py-3">Email &amp; Phone</th>
                      <th className="px-4 py-3">College / Stage</th>
                      <th className="px-4 py-3">Interest</th>
                      <th className="px-4 py-3 text-right">Submitted</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] bg-white">
                    {data.signupsSummary.recentSignups.map((user, idx) => (
                      <tr
                        key={`${user.email}-${user.submittedAt}-${idx}`}
                        className="hover:bg-[#F8FAFC]"
                      >
                        <td data-label="Name" className="px-4 py-3 font-medium text-[#0F172A]">
                          {user.fullName}
                        </td>
                        <td data-label="Contact" className="px-4 py-3 text-[#475569]">
                          <div>{user.email}</div>
                          <div className="text-xs text-[#94A3B8]">{user.phone}</div>
                        </td>
                        <td data-label="College" className="px-4 py-3 text-[#475569]">
                          <div>{user.college}</div>
                          <div className="text-xs text-[#94A3B8]">{user.yearOfStudy}</div>
                        </td>
                        <td data-label="Interest" className="px-4 py-3">
                          <Badge variant="secondary">{user.interest}</Badge>
                          {user.message ? (
                            <p className="mt-1 max-w-xs truncate text-xs text-[#94A3B8]">
                              {user.message}
                            </p>
                          ) : null}
                        </td>
                        <td
                          data-label="Submitted"
                          className="px-4 py-3 text-right text-xs text-[#94A3B8]"
                        >
                          {user.submittedAt
                            ? new Date(user.submittedAt).toLocaleString()
                            : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-4 rounded-xl border border-[#F1F5F9] bg-[#F8FAFC] p-4 text-sm text-[#475569]">
                No job alert signups recorded yet in MongoDB. Once visitors submit
                the form on the homepage, their count and details appear here.
              </p>
            )}
          </section>

          {/* Job Newsletter Popup Subscribers */}
          <section className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="flex items-center gap-2 text-base font-semibold text-[#0F172A]">
                  <Mail aria-hidden="true" className="h-4 w-4 text-[#4F46E5]" />
                  Newsletter Subscribers (Job Pages)
                </h2>
                <p className="mt-1 text-xs text-[#475569]">
                  Email &amp; field preferences saved from job detail popups in{" "}
                  <code>hingeout.newsletter_subscribers</code>.
                </p>
              </div>
              <Badge variant="primary">
                {data?.newsletterSummary?.activeSubscribers ?? 0} active subscribers
              </Badge>
            </div>

            {data?.newsletterSummary ? (
              <div className="mt-4 flex flex-wrap gap-2">
                {NEWSLETTER_FIELD_OPTIONS.map((field) => (
                  <span
                    key={field.key}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1 text-xs font-medium text-[#0F172A]"
                  >
                    <span>{field.label}:</span>
                    <span className="font-semibold text-[#4F46E5]">
                      {data.newsletterSummary?.fieldCounts[field.key] ?? 0}
                    </span>
                  </span>
                ))}
              </div>
            ) : null}

            {data?.newsletterSummary &&
            data.newsletterSummary.recentSubscribers.length > 0 ? (
              <div
                className="table-wrapper mt-4 rounded-xl border border-[#E2E8F0]"
                role="region"
                aria-label="Job newsletter subscribers"
                tabIndex={0}
              >
                <table className="responsive-table text-sm">
                  <caption className="sr-only">
                    Job newsletter subscribers segmented by field
                  </caption>
                  <thead className="bg-[#F1F5F9] text-left text-xs font-semibold uppercase tracking-wider text-[#475569]">
                    <tr>
                      <th className="px-4 py-3">Email</th>
                      <th className="px-4 py-3">Fields</th>
                      <th className="px-4 py-3">Role Type</th>
                      <th className="px-4 py-3">Source Job</th>
                      <th className="px-4 py-3 text-right">Updated</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0] bg-white">
                    {data.newsletterSummary.recentSubscribers.map((sub) => (
                      <tr key={sub.email} className="hover:bg-[#F8FAFC]">
                        <td
                          data-label="Email"
                          className="px-4 py-3 font-medium text-[#0F172A]"
                        >
                          <div>{sub.email}</div>
                          {sub.status !== "active" ? (
                            <span className="text-xs text-[#94A3B8]">
                              ({sub.status})
                            </span>
                          ) : null}
                        </td>
                        <td data-label="Fields" className="px-4 py-3">
                          <div className="flex flex-wrap gap-1.5">
                            {sub.fields.map((fieldKey) => (
                              <Badge key={fieldKey} variant="secondary">
                                {NEWSLETTER_FIELD_MAP[fieldKey]?.shortLabel ??
                                  fieldKey}
                              </Badge>
                            ))}
                          </div>
                        </td>
                        <td
                          data-label="Role Type"
                          className="px-4 py-3 text-[#475569]"
                        >
                          {sub.rolePreference === "internship"
                            ? "Internships"
                            : sub.rolePreference === "full_time"
                              ? "Full-time"
                              : "Both"}
                        </td>
                        <td
                          data-label="Source Job"
                          className="px-4 py-3 text-xs text-[#475569]"
                        >
                          {sub.sourceJobTitle
                            ? `${sub.sourceJobTitle} (${sub.sourceCompany})`
                            : "Direct"}
                        </td>
                        <td
                          data-label="Updated"
                          className="px-4 py-3 text-right text-xs text-[#94A3B8]"
                        >
                          {sub.updatedAt
                            ? new Date(sub.updatedAt).toLocaleString()
                            : "—"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-4 rounded-xl border border-[#F1F5F9] bg-[#F8FAFC] p-4 text-sm text-[#475569]">
                No newsletter subscribers recorded yet in MongoDB. Once visitors
                subscribe from a job detail page, they will appear here by
                field.
              </p>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}
