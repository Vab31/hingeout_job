import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  getLocalTrackingEvents,
  summarizeTrackingEvents,
  type TimeframeKey,
  type TrackingEventRecord,
} from "@/lib/analytics";
import { createRateLimiter, getClientIp } from "@/lib/api-utils";
import {
  getEarlyAccessSignupsFromMongo,
  getNewsletterSubscribersFromMongo,
  getTrackingEventsFromMongo,
  isMongoConfigured,
} from "@/lib/mongodb";
import { SITE_CONFIG } from "@/lib/site";

const AUTH_COOKIE_NAME = "hingeout_dash_session";
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const VALID_TIMEFRAMES = new Set<TimeframeKey>(["7d", "30d", "all"]);

const isLoginRateLimited = createRateLimiter(15 * 60 * 1000, 10);

function safeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

function getConfiguredCredentials(): {
  username: string;
  password: string;
  configured: boolean;
} {
  const username = (
    process.env.DASHBOARD_USERNAME?.trim() || SITE_CONFIG.contactEmail
  ).toLowerCase();
  const password = process.env.DASHBOARD_PASSWORD?.trim() || "";
  return {
    username,
    password,
    configured: Boolean(username && password),
  };
}

function signSessionToken(username: string, secret: string, nowMs: number): string {
  const payload = Buffer.from(
    JSON.stringify({
      user: username,
      exp: nowMs + SESSION_TTL_MS,
    })
  ).toString("base64url");
  const sig = createHmac("sha256", `${username}:${secret}`)
    .update(payload)
    .digest("base64url");
  return `${payload}.${sig}`;
}

function verifySessionToken(
  token: string,
  expectedUser: string,
  secret: string,
  nowMs = Date.now()
): boolean {
  const dotIndex = token.indexOf(".");
  if (dotIndex <= 0) return false;

  const payload = token.slice(0, dotIndex);
  const sig = token.slice(dotIndex + 1);
  if (!payload || !sig) return false;

  const expectedSig = createHmac("sha256", `${expectedUser}:${secret}`)
    .update(payload)
    .digest("base64url");

  if (!safeCompare(sig, expectedSig)) return false;

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    ) as { user?: string; exp?: number };
    if (!parsed.user || !safeCompare(parsed.user, expectedUser)) return false;
    if (typeof parsed.exp !== "number" || parsed.exp < nowMs) return false;
    return true;
  } catch {
    return false;
  }
}

function isAuthorized(request: NextRequest): {
  authorized: boolean;
  configured: boolean;
} {
  const creds = getConfiguredCredentials();
  if (!creds.configured) {
    return { authorized: false, configured: false };
  }

  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value ?? "";
  if (token && verifySessionToken(token, creds.username, creds.password)) {
    return { authorized: true, configured: true };
  }

  return { authorized: false, configured: true };
}

function normalizeRow(raw: Record<string, unknown>): TrackingEventRecord {
  const str = (key: string) =>
    typeof raw[key] === "string" ? raw[key].trim() : String(raw[key] ?? "");

  return {
    timestamp: str("timestamp"),
    event: str("event"),
    slug: str("slug"),
    jobTitle: str("jobTitle"),
    company: str("company"),
    label: str("label"),
    targetUrl: str("targetUrl"),
    ref: str("ref"),
    utmMedium: str("utmMedium"),
    utmCampaign: str("utmCampaign"),
    referrer: str("referrer"),
    path: str("path"),
    userAgent: str("userAgent"),
    visitorId: str("visitorId"),
  };
}

export async function POST(request: NextRequest) {
  const now = Date.now();
  const clientIp = getClientIp(request);
  const rateCheck = isLoginRateLimited(clientIp, now);

  if (rateCheck.limited) {
    return NextResponse.json(
      {
        ok: false,
        error: "Too many login attempts. Please wait a few minutes and try again.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateCheck.retryAfterSec),
        },
      }
    );
  }

  const creds = getConfiguredCredentials();
  if (!creds.configured) {
    return NextResponse.json(
      {
        ok: false,
        misconfigured: true,
        error:
          "Dashboard credentials are not configured. Set DASHBOARD_PASSWORD in environment variables.",
      },
      { status: 503 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 }
    );
  }

  const submittedUser =
    typeof body.username === "string" ? body.username.trim().toLowerCase() : "";
  const submittedPass =
    typeof body.password === "string" ? body.password.trim() : "";

  if (
    !submittedUser ||
    !submittedPass ||
    !safeCompare(submittedUser, creds.username) ||
    !safeCompare(submittedPass, creds.password)
  ) {
    return NextResponse.json(
      { ok: false, error: "Invalid login or password." },
      { status: 401 }
    );
  }

  const token = signSessionToken(creds.username, creds.password, now);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_MS / 1000,
  });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(AUTH_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}

export async function GET(request: NextRequest) {
  const auth = isAuthorized(request);
  if (!auth.authorized) {
    return NextResponse.json(
      {
        ok: false,
        locked: true,
        misconfigured: !auth.configured,
        error: auth.configured
          ? "Sign in required."
          : "Set DASHBOARD_PASSWORD in environment variables to enable dashboard login.",
      },
      { status: 401 }
    );
  }

  const rawRange = request.nextUrl.searchParams.get("range") as TimeframeKey | null;
  const timeframe: TimeframeKey =
    rawRange && VALID_TIMEFRAMES.has(rawRange) ? rawRange : "30d";

  if (isMongoConfigured()) {
    const [mongoEvents, signupsSummary, newsletterSummary] = await Promise.all([
      getTrackingEventsFromMongo(2500),
      getEarlyAccessSignupsFromMongo(50),
      getNewsletterSubscribersFromMongo(50),
    ]);
    if (mongoEvents !== null) {
      const summary = summarizeTrackingEvents(mongoEvents, timeframe);
      return NextResponse.json({
        ok: true,
        source: "mongodb",
        needsWebhookSetup: false,
        needsDoGetSetup: false,
        summary,
        signupsSummary,
        newsletterSummary,
      });
    }
  }

  const webhookUrl = process.env.GOOGLE_SHEET_TRACKING_WEBHOOK_URL?.trim();

  if (!webhookUrl) {
    const localSummary = summarizeTrackingEvents(
      getLocalTrackingEvents(),
      timeframe
    );
    return NextResponse.json({
      ok: true,
      source: "local",
      needsWebhookSetup: true,
      needsDoGetSetup: false,
      summary: localSummary,
    });
  }

  try {
    const url = new URL(webhookUrl);
    url.searchParams.set("action", "analytics");
    url.searchParams.set("limit", "2500");

    const sheetResponse = await fetch(url.toString(), {
      method: "GET",
      redirect: "follow",
      cache: "no-store",
    });

    const contentType = sheetResponse.headers.get("content-type") ?? "";
    const text = await sheetResponse.text();

    // Google Apps Script returns an HTML page when doGet() is missing.
    if (!sheetResponse.ok || !contentType.includes("application/json")) {
      const localSummary = summarizeTrackingEvents(
        getLocalTrackingEvents(),
        timeframe
      );
      return NextResponse.json({
        ok: true,
        source: "local",
        needsWebhookSetup: false,
        needsDoGetSetup: true,
        summary: localSummary,
      });
    }

    const parsed = JSON.parse(text) as {
      ok?: boolean;
      rows?: Array<Record<string, unknown>>;
      events?: Array<Record<string, unknown>>;
    };

    const rawList = Array.isArray(parsed.rows)
      ? parsed.rows
      : Array.isArray(parsed.events)
        ? parsed.events
        : [];

    const normalized = rawList.map(normalizeRow);
    const summary = summarizeTrackingEvents(normalized, timeframe);

    return NextResponse.json({
      ok: true,
      source: "google_sheet",
      needsWebhookSetup: false,
      needsDoGetSetup: false,
      summary,
    });
  } catch (error) {
    console.error("[analytics] Failed to read Google Sheet:", error);
    const localSummary = summarizeTrackingEvents(
      getLocalTrackingEvents(),
      timeframe
    );
    return NextResponse.json({
      ok: true,
      source: "local",
      needsWebhookSetup: false,
      needsDoGetSetup: true,
      summary: localSummary,
    });
  }
}
