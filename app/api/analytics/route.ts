import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  getLocalTrackingEvents,
  summarizeTrackingEvents,
  type TimeframeKey,
  type TrackingEventRecord,
} from "@/lib/analytics";

const AUTH_COOKIE_NAME = "hingeout_dash_auth";
const VALID_TIMEFRAMES = new Set<TimeframeKey>(["7d", "30d", "all"]);

function safeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

function isAuthorized(request: NextRequest): boolean {
  const requiredPass = process.env.DASHBOARD_PASSWORD?.trim();
  if (!requiredPass) return true;

  const headerPass = request.headers.get("x-dashboard-password")?.trim() ?? "";
  if (headerPass && safeCompare(headerPass, requiredPass)) return true;

  const cookiePass = request.cookies.get(AUTH_COOKIE_NAME)?.value ?? "";
  if (cookiePass && safeCompare(cookiePass, requiredPass)) return true;

  return false;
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
  const requiredPass = process.env.DASHBOARD_PASSWORD?.trim();
  if (!requiredPass) {
    return NextResponse.json({ ok: true });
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

  const submitted =
    typeof body.password === "string" ? body.password.trim() : "";

  if (!submitted || !safeCompare(submitted, requiredPass)) {
    return NextResponse.json(
      { ok: false, error: "Incorrect dashboard password." },
      { status: 401 }
    );
  }

  const response = NextResponse.json({ ok: true });
  response.cookies.set(AUTH_COOKIE_NAME, requiredPass, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return response;
}

export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) {
    return NextResponse.json(
      { ok: false, locked: true, error: "Password required." },
      { status: 401 }
    );
  }

  const rawRange = request.nextUrl.searchParams.get("range") as TimeframeKey | null;
  const timeframe: TimeframeKey =
    rawRange && VALID_TIMEFRAMES.has(rawRange) ? rawRange : "30d";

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
