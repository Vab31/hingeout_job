"use client";

import { useCallback, useEffect, useId, useState, type CSSProperties, type FormEvent } from "react";
import Link from "next/link";
import {
  Activity,
  BarChart3,
  Check,
  Copy,
  Eye,
  EyeOff,
  Lock,
  LogOut,
  MousePointerClick,
  RefreshCw,
  Share2,
  Users,
} from "lucide-react";
import type { AnalyticsSummary, TimeframeKey } from "@/lib/analytics";

interface AnalyticsApiResponse {
  ok: boolean;
  locked?: boolean;
  misconfigured?: boolean;
  error?: string;
  source?: "google_sheet" | "local";
  needsWebhookSetup?: boolean;
  needsDoGetSetup?: boolean;
  summary?: AnalyticsSummary;
}

const APPS_SCRIPT_SNIPPET = `function doPost(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var data = JSON.parse(e.postData.contents || "{}");

    sheet.appendRow([
      data.timestamp || new Date().toISOString(),
      data.event || "",
      data.slug || "",
      data.jobTitle || "",
      data.company || "",
      data.label || "",
      data.targetUrl || "",
      data.ref || "",
      data.utmMedium || "",
      data.utmCampaign || "",
      data.referrer || "",
      data.path || "",
      data.userAgent || "",
      data.visitorId || "",
    ]);

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}

function doGet(e) {
  try {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
    var values = sheet.getDataRange().getValues();
    if (values.length <= 1) {
      return ContentService
        .createTextOutput(JSON.stringify({ ok: true, rows: [] }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    var headers = values[0];
    var rows = [];
    var limit = Math.min(Number((e && e.parameter && e.parameter.limit) || 2500), values.length - 1);
    var start = Math.max(1, values.length - limit);

    for (var i = start; i < values.length; i++) {
      var rowObj = {};
      for (var j = 0; j < headers.length; j++) {
        rowObj[String(headers[j]).trim()] = values[i][j];
      }
      rows.push(rowObj);
    }

    return ContentService
      .createTextOutput(JSON.stringify({ ok: true, rows: rows }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({ ok: false, error: String(err) }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}`;

const TIMEFRAME_OPTIONS: Array<{ key: TimeframeKey; label: string }> = [
  { key: "7d", label: "Last 7 days" },
  { key: "30d", label: "Last 30 days" },
  { key: "all", label: "All time" },
];

function formatShortDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(parsed);
}

function formatEventTime(timestamp: string): string {
  const parsed = new Date(timestamp);
  if (Number.isNaN(parsed.getTime())) return timestamp;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
}

function formatEventBadge(event: string): string {
  switch (event) {
    case "page_view":
      return "Page visit";
    case "job_view":
      return "Job view";
    case "job_apply_click":
      return "Apply click";
    case "job_share_click":
      return "Share click";
    default:
      return event;
  }
}

export function AnalyticsDashboard() {
  const usernameInputId = useId();
  const passwordInputId = useId();
  const [timeframe, setTimeframe] = useState<TimeframeKey>("30d");
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<AnalyticsApiResponse | null>(null);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authError, setAuthError] = useState("");
  const [unlocking, setUnlocking] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);
  const [autoRefresh, setAutoRefresh] = useState(true);

  const fetchAnalytics = useCallback(async (range: TimeframeKey) => {
    try {
      const response = await fetch(`/api/analytics?range=${range}`, {
        cache: "no-store",
      });
      return (await response.json()) as AnalyticsApiResponse;
    } catch {
      return {
        ok: false,
        error: "Unable to load analytics right now. Please try again.",
      } satisfies AnalyticsApiResponse;
    }
  }, []);

  const refreshAnalytics = useCallback(
    async (range: TimeframeKey) => {
      setLoading(true);
      const json = await fetchAnalytics(range);
      setData(json);
      setLoading(false);
    },
    [fetchAnalytics]
  );

  useEffect(() => {
    let active = true;
    void fetchAnalytics(timeframe).then((json) => {
      if (!active) return;
      setData(json);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [timeframe, fetchAnalytics]);

  useEffect(() => {
    if (!autoRefresh || data?.locked) return;

    const intervalId = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      void fetchAnalytics(timeframe).then((json) => {
        setData(json);
      });
    }, 15_000);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [autoRefresh, data?.locked, timeframe, fetchAnalytics]);

  const handleTimeframeChange = (nextRange: TimeframeKey) => {
    if (nextRange === timeframe) return;
    setLoading(true);
    setTimeframe(nextRange);
  };

  const handleUnlock = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setAuthError("");

    if (!username.trim()) {
      setAuthError("Please enter your login email or username.");
      document.getElementById(usernameInputId)?.focus();
      return;
    }

    if (!password.trim()) {
      setAuthError("Please enter your password.");
      document.getElementById(passwordInputId)?.focus();
      return;
    }

    setUnlocking(true);
    try {
      const response = await fetch("/api/analytics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      const json = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !json.ok) {
        setAuthError(json.error || "Invalid login or password.");
        return;
      }
      setPassword("");
      await refreshAnalytics(timeframe);
    } catch {
      setAuthError("Network error while signing in.");
    } finally {
      setUnlocking(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/analytics", { method: "DELETE" });
    setData({ ok: false, locked: true });
  };

  const handleCopyScript = async () => {
    try {
      await navigator.clipboard.writeText(APPS_SCRIPT_SNIPPET);
      setCopiedScript(true);
      setTimeout(() => setCopiedScript(false), 2200);
    } catch {
      setCopiedScript(false);
    }
  };

  if (data?.locked) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-slate-800/90 bg-[#0e131b] p-6 sm:p-8">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-sky-400/30 bg-sky-500/10 text-sky-300">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </div>
        <h2 className="mt-4 text-xl font-bold text-slate-100">
          Admin sign in
        </h2>
        <p className="mt-1.5 text-sm text-slate-400">
          Sign in with your dashboard username and password to view Hingeout
          visitor analytics.
        </p>

        {data.misconfigured ? (
          <p
            role="status"
            className="mt-4 rounded-xl border border-sky-400/30 bg-sky-500/10 px-4 py-3 text-xs text-sky-200"
          >
            Set <code className="font-semibold">DASHBOARD_PASSWORD</code> (and
            optional <code className="font-semibold">DASHBOARD_USERNAME</code>)
            in <code className="font-semibold">.env.local</code> or Vercel
            Environment Variables to enable sign-in.
          </p>
        ) : null}

        <form onSubmit={handleUnlock} noValidate className="mt-6 space-y-4">
          <div>
            <label
              htmlFor={usernameInputId}
              className="block text-sm font-medium text-slate-200"
            >
              Login / Email
            </label>
            <input
              id={usernameInputId}
              name="username"
              type="text"
              autoComplete="username"
              autoCorrect="off"
              autoCapitalize="none"
              spellCheck={false}
              required
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                if (authError) setAuthError("");
              }}
              placeholder="dharanastudy@gmail.com"
              className="mt-1.5 min-h-12 w-full rounded-xl border border-slate-700 bg-[#07090d] px-4 text-base text-slate-100 placeholder:text-slate-500 focus-visible:border-sky-400"
            />
          </div>

          <div>
            <label
              htmlFor={passwordInputId}
              className="block text-sm font-medium text-slate-200"
            >
              Password
            </label>
            <div className="relative mt-1.5">
              <input
                id={passwordInputId}
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  if (authError) setAuthError("");
                }}
                aria-invalid={authError ? "true" : undefined}
                className="min-h-12 w-full rounded-xl border border-slate-700 bg-[#07090d] pr-12 pl-4 text-base text-slate-100 focus-visible:border-sky-400"
              />
              <button
                type="button"
                aria-pressed={showPassword}
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute top-1/2 right-2 inline-flex min-h-9 min-w-9 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {authError ? (
              <p role="alert" className="mt-2 text-xs text-rose-300">
                {authError}
              </p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={unlocking || data.misconfigured}
            className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-sky-400 px-5 text-sm font-semibold text-slate-950 transition-colors hover:bg-sky-300 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {unlocking ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    );
  }

  const summary = data?.summary;
  const maxDailyVisits = Math.max(
    1,
    ...(summary?.dailySeries.map((d) => d.visits) ?? [1])
  );

  return (
    <div className="space-y-8">
      {/* Controls & Status Bar */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-800/90 bg-[#0e131b] p-4 sm:flex-row sm:items-center sm:p-5">
        <div className="flex flex-wrap items-center gap-2.5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium ${
              data?.source === "google_sheet"
                ? "border-sky-400/35 bg-sky-500/10 text-sky-300"
                : "border-slate-700 bg-slate-800/80 text-slate-300"
            }`}
          >
            <Activity className="h-3.5 w-3.5" aria-hidden="true" />
            <span>
              {data?.source === "google_sheet"
                ? "Connected to Google Sheet"
                : "Local session preview"}
            </span>
          </span>

          {summary ? (
            <span className="text-xs text-slate-400">
              {summary.totalEvents} total events logged
            </span>
          ) : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div
            role="group"
            aria-label="Timeframe"
            className="inline-flex rounded-xl border border-slate-800 bg-[#07090d] p-1"
          >
            {TIMEFRAME_OPTIONS.map((opt) => {
              const active = timeframe === opt.key;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => handleTimeframeChange(opt.key)}
                  aria-pressed={active}
                  className={`min-h-9 rounded-lg px-3 text-xs font-medium transition-colors ${
                    active
                      ? "bg-sky-400 text-slate-950"
                      : "text-slate-300 hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setAutoRefresh((prev) => !prev)}
            aria-pressed={autoRefresh}
            className={`inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3.5 text-xs font-medium transition-colors ${
              autoRefresh
                ? "border-sky-400/40 bg-sky-500/10 text-sky-300"
                : "border-slate-700 bg-[#07090d] text-slate-300 hover:border-slate-600"
            }`}
          >
            <span
              aria-hidden="true"
              className={`h-2 w-2 rounded-full ${
                autoRefresh ? "bg-sky-400" : "bg-slate-500"
              }`}
            />
            <span>Live 15s</span>
          </button>

          <button
            type="button"
            onClick={() => void refreshAnalytics(timeframe)}
            disabled={loading}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-700 bg-[#07090d] px-3.5 text-xs font-medium text-slate-200 transition-colors hover:border-sky-400/50 hover:text-sky-300 disabled:opacity-60"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            <span>Refresh</span>
          </button>

          <button
            type="button"
            onClick={() => void handleLogout()}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-xl border border-slate-700 bg-[#07090d] px-3.5 text-xs font-medium text-slate-300 transition-colors hover:border-rose-400/40 hover:text-rose-200"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Log out</span>
          </button>
        </div>
      </div>

      {/* Setup Banner when doGet() isn't deployed in Google Apps Script yet */}
      {(data?.needsDoGetSetup || data?.needsWebhookSetup) && (
        <div className="rounded-2xl border border-sky-400/30 bg-[#0e131b] p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-start">
            <div>
              <h2 className="text-base font-semibold text-slate-100">
                {data.needsWebhookSetup
                  ? "Connect your Google Sheet webhook to persist visits"
                  : "Enable Google Sheet reading (add doGet to Apps Script)"}
              </h2>
              <p className="mt-1 max-w-2xl text-sm text-slate-400">
                {data.needsWebhookSetup
                  ? "Set GOOGLE_SHEET_TRACKING_WEBHOOK_URL in .env.local and Vercel to persist visits across sessions. Right now you are seeing events from the current server session."
                  : "Your sheet is already receiving POST tracking events, but your Apps Script needs the doGet(e) function below so this dashboard can read historical rows back from Google Sheets."}
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleCopyScript}
                className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-xl border border-sky-400/40 bg-sky-500/10 px-3.5 py-2 text-xs font-semibold text-sky-300 transition-colors hover:bg-sky-500/20"
              >
                {copiedScript ? (
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span>{copiedScript ? "Copied script" : "Copy Apps Script"}</span>
              </button>
              <span role="status" aria-live="polite" className="sr-only">
                {copiedScript ? "Apps Script copied to clipboard" : ""}
              </span>
            </div>
          </div>

          <details className="faq-details mt-4 rounded-xl border border-slate-800 bg-[#07090d]">
            <summary className="faq-summary cursor-pointer px-4 py-3 text-xs font-semibold text-slate-300 hover:text-sky-300">
              View updated Apps Script code (also ensure Sheet1 row 1 includes column `visitorId`)
            </summary>
            <div className="border-t border-slate-800 p-4">
              <pre className="overflow-x-auto text-xs leading-relaxed text-slate-300">
                <code>{APPS_SCRIPT_SNIPPET}</code>
              </pre>
            </div>
          </details>
        </div>
      )}

      {data?.error && !summary ? (
        <div
          role="alert"
          className="rounded-2xl border border-rose-400/30 bg-rose-500/10 p-6 text-sm text-rose-200"
        >
          {data.error}
        </div>
      ) : null}

      {summary ? (
        <>
          {/* Live Visitors Banner */}
          <section
            aria-label="Live visitors"
            className="rounded-2xl border border-sky-400/30 bg-[#0e131b] p-5 shadow-[0_0_40px_-18px_rgba(56,189,248,0.28)] sm:p-6"
          >
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3.5">
                <span className="relative flex h-3.5 w-3.5 shrink-0" aria-hidden="true">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-sky-400 opacity-75 motion-safe:animate-ping" />
                  <span className="relative inline-flex h-3.5 w-3.5 rounded-full bg-sky-400" />
                </span>
                <div>
                  <div className="flex flex-wrap items-baseline gap-2.5">
                    <span className="text-2xl font-bold tracking-tight text-slate-50 sm:text-3xl">
                      {summary.liveNow.activeVisitors}
                    </span>
                    <span className="text-sm font-semibold text-sky-300">
                      {summary.liveNow.activeVisitors === 1
                        ? "live visitor on site right now"
                        : "live visitors on site right now"}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-slate-400">
                    Active in the last {summary.liveNow.windowMinutes} minutes
                    (updated automatically every 15s while open)
                  </p>
                </div>
              </div>

              {summary.liveNow.activePages.length > 0 ? (
                <ul className="flex flex-wrap gap-2" aria-label="Pages currently being viewed">
                  {summary.liveNow.activePages.map((page) => (
                    <li key={page.path}>
                      <Link
                        href={page.path}
                        className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-[#07090d] px-3 py-1 text-xs font-medium text-slate-200 transition-colors hover:border-sky-400/50 hover:text-sky-300"
                      >
                        <span className="max-w-44 truncate">{page.title}</span>
                        <span className="rounded-full bg-sky-500/20 px-1.5 py-0.5 text-[11px] font-bold text-sky-300">
                          {page.visitors}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              ) : (
                <span className="text-xs text-slate-500">
                  No active visitors in the last {summary.liveNow.windowMinutes} min
                </span>
              )}
            </div>
          </section>

          {/* 4 Summary KPI Cards */}
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <article className="rounded-2xl border border-slate-800/90 bg-[#0e131b] p-5">
              <div className="flex items-center justify-between text-xs font-medium text-slate-400">
                <span>Total visits</span>
                <Eye className="h-4 w-4 text-sky-400" aria-hidden="true" />
              </div>
              <p className="mt-3 text-3xl font-bold tracking-tight text-slate-50">
                {summary.totalVisits.toLocaleString()}
              </p>
              <p className="mt-1.5 text-xs text-slate-400">
                Home {summary.homeVisits} · Jobs {summary.jobsIndexVisits} ·
                Details {summary.jobDetailVisits}
              </p>
            </article>

            <article className="rounded-2xl border border-slate-800/90 bg-[#0e131b] p-5">
              <div className="flex items-center justify-between text-xs font-medium text-slate-400">
                <span>Unique visitors</span>
                <Users className="h-4 w-4 text-sky-400" aria-hidden="true" />
              </div>
              <p className="mt-3 text-3xl font-bold tracking-tight text-slate-50">
                {summary.uniqueVisitors !== null
                  ? summary.uniqueVisitors.toLocaleString()
                  : "—"}
              </p>
              <p className="mt-1.5 text-xs text-slate-400">
                {summary.uniqueVisitors !== null
                  ? "Distinct browser visitors"
                  : "Starts counting after visitorId deploys"}
              </p>
            </article>

            <article className="rounded-2xl border border-slate-800/90 bg-[#0e131b] p-5">
              <div className="flex items-center justify-between text-xs font-medium text-slate-400">
                <span>Apply clicks</span>
                <MousePointerClick
                  className="h-4 w-4 text-sky-400"
                  aria-hidden="true"
                />
              </div>
              <p className="mt-3 text-3xl font-bold tracking-tight text-slate-50">
                {summary.applyClicks.toLocaleString()}
              </p>
              <p className="mt-1.5 text-xs text-slate-400">
                {summary.applyRatePct}% click-through from visits
              </p>
            </article>

            <article className="rounded-2xl border border-slate-800/90 bg-[#0e131b] p-5">
              <div className="flex items-center justify-between text-xs font-medium text-slate-400">
                <span>Share actions</span>
                <Share2 className="h-4 w-4 text-sky-400" aria-hidden="true" />
              </div>
              <p className="mt-3 text-3xl font-bold tracking-tight text-slate-50">
                {summary.shareClicks.toLocaleString()}
              </p>
              <p className="mt-1.5 text-xs text-slate-400">
                Copy caption & LinkedIn shares
              </p>
            </article>
          </div>

          {/* Daily Visits Chart + Traffic Sources */}
          <div className="grid gap-6 lg:grid-cols-3">
            <section className="rounded-2xl border border-slate-800/90 bg-[#0e131b] p-5 sm:p-6 lg:col-span-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="flex items-center gap-2 text-base font-semibold text-slate-100">
                  <BarChart3
                    className="h-4 w-4 text-sky-400"
                    aria-hidden="true"
                  />
                  <span>Daily visits (up to last 14 active days)</span>
                </h2>
              </div>

              {summary.dailySeries.length > 0 ? (
                <ul
                  aria-label="Daily visits chart"
                  className="mt-6 flex h-52 items-end gap-2 border-b border-slate-800 pb-2 sm:gap-3"
                >
                  {summary.dailySeries.map((point) => {
                    const heightPct = Math.max(
                      8,
                      Math.round((point.visits / maxDailyVisits) * 100)
                    );
                    return (
                      <li
                        key={point.date}
                        className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1.5"
                      >
                        <span className="text-[11px] font-semibold text-slate-300">
                          {point.visits}
                        </span>
                        <div
                          className="w-full max-w-10 rounded-t-lg bg-sky-400/80 transition-all hover:bg-sky-300"
                          style={{ height: `${heightPct}%` }}
                          title={`${formatShortDate(point.date)}: ${point.visits} visits, ${point.applyClicks} apply clicks`}
                        />
                        <time
                          dateTime={point.date}
                          className="truncate text-[10px] text-slate-400"
                        >
                          {formatShortDate(point.date)}
                        </time>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-6 rounded-xl border border-dashed border-slate-800 bg-[#07090d] p-8 text-center text-sm text-slate-400">
                  No visits recorded in this timeframe yet. Visit{" "}
                  <Link href="/" className="text-sky-300 underline">
                    Home
                  </Link>{" "}
                  or{" "}
                  <Link href="/jobs" className="text-sky-300 underline">
                    Jobs
                  </Link>{" "}
                  and click Refresh.
                </p>
              )}
            </section>

            <section className="rounded-2xl border border-slate-800/90 bg-[#0e131b] p-5 sm:p-6">
              <h2 className="text-base font-semibold text-slate-100">
                Top traffic sources
              </h2>
              <p className="mt-1 text-xs text-slate-400">
                Attributed via <code className="text-sky-300">?ref=</code>,
                UTM, or referrer domain
              </p>

              {summary.topSources.length > 0 ? (
                <ul className="mt-5 space-y-3">
                  {summary.topSources.map((src) => {
                    const widthPct =
                      summary.totalVisits > 0
                        ? Math.max(
                            6,
                            Math.round((src.visits / summary.totalVisits) * 100)
                          )
                        : 0;
                    return (
                      <li key={src.source} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="truncate font-medium text-slate-200">
                            {src.source}
                          </span>
                          <span className="font-semibold text-sky-300">
                            {src.visits}
                          </span>
                        </div>
                        <div className="h-2 w-full overflow-hidden rounded-full bg-slate-800">
                          <div
                            className="h-full rounded-full bg-sky-400/80"
                            style={{ width: `${widthPct}%` }}
                          />
                        </div>
                      </li>
                    );
                  })}
                </ul>
              ) : (
                <p className="mt-6 text-sm text-slate-500">
                  No source data yet.
                </p>
              )}
            </section>
          </div>

          {/* Top Pages & Job Listings Table */}
          <section className="rounded-2xl border border-slate-800/90 bg-[#0e131b] p-5 sm:p-6">
            <h2
              id="top-pages-caption"
              className="text-base font-semibold text-slate-100"
            >
              Pages &amp; job listings performance
            </h2>

            {summary.topPages.length > 0 ? (
              <div
                tabIndex={0}
                role="region"
                aria-labelledby="top-pages-caption"
                className="table-wrapper mt-4"
              >
                <table
                  className="responsive-table text-left text-sm"
                  style={
                    {
                      "--label-2": '"Visits"',
                      "--label-3": '"Unique"',
                      "--label-4": '"Apply clicks"',
                      "--label-5": '"Shares"',
                    } as CSSProperties
                  }
                >
                  <caption className="sr-only">
                    Visits, unique visitors, apply clicks, and share clicks by page
                  </caption>
                  <thead>
                    <tr className="border-b border-slate-800 text-xs font-semibold uppercase tracking-wider text-slate-400">
                      <th scope="col" className="px-3 py-3">
                        Page / Role
                      </th>
                      <th scope="col" className="px-3 py-3">
                        Visits
                      </th>
                      <th scope="col" className="px-3 py-3">
                        Unique
                      </th>
                      <th scope="col" className="px-3 py-3">
                        Apply clicks
                      </th>
                      <th scope="col" className="px-3 py-3">
                        Shares
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 text-slate-300">
                    {summary.topPages.map((row) => (
                      <tr key={row.path}>
                        <th
                          scope="row"
                          className="px-3 py-3 font-medium text-slate-100"
                        >
                          <Link
                            href={row.path}
                            className="hover:text-sky-300 hover:underline"
                          >
                            {row.title}
                          </Link>
                        </th>
                        <td className="px-3 py-3 font-semibold text-sky-300">
                          {row.visits}
                        </td>
                        <td className="px-3 py-3">
                          {row.uniqueVisitors > 0 ? row.uniqueVisitors : "—"}
                        </td>
                        <td className="px-3 py-3">{row.applyClicks}</td>
                        <td className="px-3 py-3">{row.shareClicks}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-4 text-sm text-slate-500">
                No page metrics recorded yet.
              </p>
            )}
          </section>

          {/* Recent Activity Log */}
          <section className="rounded-2xl border border-slate-800/90 bg-[#0e131b] p-5 sm:p-6">
            <h2
              id="recent-events-caption"
              className="text-base font-semibold text-slate-100"
            >
              Recent activity (latest 20 events)
            </h2>

            {summary.recentEvents.length > 0 ? (
              <div
                tabIndex={0}
                role="region"
                aria-labelledby="recent-events-caption"
                className="table-wrapper mt-4"
              >
                <table
                  className="responsive-table text-left text-sm"
                  style={
                    {
                      "--label-2": '"Event"',
                      "--label-3": '"Page"',
                      "--label-4": '"Source"',
                    } as CSSProperties
                  }
                >
                  <caption className="sr-only">
                    Latest 20 tracked visits, apply clicks, and share events
                  </caption>
                  <thead>
                    <tr className="border-b border-slate-800 text-xs font-semibold uppercase tracking-wider text-slate-400">
                      <th scope="col" className="px-3 py-3">
                        Time
                      </th>
                      <th scope="col" className="px-3 py-3">
                        Event
                      </th>
                      <th scope="col" className="px-3 py-3">
                        Page
                      </th>
                      <th scope="col" className="px-3 py-3">
                        Source
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/70 text-slate-300">
                    {summary.recentEvents.map((item, idx) => (
                      <tr key={`${item.timestamp}-${item.event}-${idx}`}>
                        <th
                          scope="row"
                          className="whitespace-nowrap px-3 py-3 text-xs font-medium text-slate-400"
                        >
                          <time dateTime={item.timestamp}>
                            {formatEventTime(item.timestamp)}
                          </time>
                        </th>
                        <td className="px-3 py-3">
                          <span className="inline-flex rounded-full border border-sky-400/25 bg-sky-500/10 px-2.5 py-0.5 text-xs font-medium text-sky-300">
                            {formatEventBadge(item.event)}
                          </span>
                        </td>
                        <td className="px-3 py-3 text-slate-200">
                          {item.jobTitle
                            ? `${item.jobTitle} (${item.company})`
                            : item.path || "/"}
                        </td>
                        <td className="px-3 py-3 text-xs text-slate-400">
                          {item.ref || item.referrer || "direct"}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-4 text-sm text-slate-500">
                No recent events yet.
              </p>
            )}
          </section>
        </>
      ) : null}
    </div>
  );
}
