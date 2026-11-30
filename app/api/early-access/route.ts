import { NextRequest, NextResponse } from "next/server";

export interface EarlyAccessPayload {
  fullName: string;
  email: string;
  phone: string;
  college: string;
  yearOfStudy: string;
  interest: "Building with AI" | "Jobs & internships" | "Both";
  message?: string;
  website?: string; // Honeypot field
}

const VALID_INTERESTS = new Set([
  "Building with AI",
  "Jobs & internships",
  "Both",
]);

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const RATE_LIMIT_MAX_REQUESTS = 5;

const ipBuckets = new Map<string, number[]>();

function getClientIp(request: NextRequest): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const firstIp = forwarded.split(",")[0]?.trim();
    if (firstIp) return firstIp;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return "local";
}

function isRateLimited(ip: string, now: number): { limited: boolean; retryAfterSec: number } {
  const windowStart = now - RATE_LIMIT_WINDOW_MS;
  const recentTimestamps = (ipBuckets.get(ip) ?? []).filter(
    (timestamp) => timestamp > windowStart
  );

  if (recentTimestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    const oldest = recentTimestamps[0] ?? now;
    const retryAfterSec = Math.max(
      1,
      Math.ceil((oldest + RATE_LIMIT_WINDOW_MS - now) / 1000)
    );
    ipBuckets.set(ip, recentTimestamps);
    return { limited: true, retryAfterSec };
  }

  recentTimestamps.push(now);
  ipBuckets.set(ip, recentTimestamps);

  // Keep memory bounded if many distinct IPs hit a single serverless instance.
  if (ipBuckets.size > 1000) {
    for (const [key, timestamps] of ipBuckets.entries()) {
      const fresh = timestamps.filter((t) => t > windowStart);
      if (fresh.length === 0) ipBuckets.delete(key);
    }
  }

  return { limited: false, retryAfterSec: 0 };
}

function sanitizeField(value: unknown, maxLength: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLength);
}

export async function POST(request: NextRequest) {
  const now = Date.now();
  const clientIp = getClientIp(request);
  const rateCheck = isRateLimited(clientIp, now);

  if (rateCheck.limited) {
    return NextResponse.json(
      {
        ok: false,
        error: "Too many submissions. Please wait a few minutes and try again.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateCheck.retryAfterSec),
        },
      }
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

  // Silently accept & discard honeypot spam submissions.
  const honeypot = sanitizeField(body.website, 200);
  if (honeypot.length > 0) {
    return NextResponse.json({
      ok: true,
      message: "You are on the early-access list.",
    });
  }

  const fullName = sanitizeField(body.fullName, 120);
  const email = sanitizeField(body.email, 160);
  const phone = sanitizeField(body.phone, 40);
  const college = sanitizeField(body.college, 160);
  const yearOfStudy = sanitizeField(body.yearOfStudy, 60);
  const interest = sanitizeField(body.interest, 60);
  const message = sanitizeField(body.message, 1000);

  if (!fullName || fullName.length < 2) {
    return NextResponse.json(
      { ok: false, error: "Please enter your full name." },
      { status: 400 }
    );
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  if (!phone || phone.replace(/\D/g, "").length < 7) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid phone or WhatsApp number." },
      { status: 400 }
    );
  }

  if (!college || college.length < 2) {
    return NextResponse.json(
      { ok: false, error: "Please enter your college or university." },
      { status: 400 }
    );
  }

  if (!yearOfStudy) {
    return NextResponse.json(
      { ok: false, error: "Please select your year of study." },
      { status: 400 }
    );
  }

  if (!VALID_INTERESTS.has(interest)) {
    return NextResponse.json(
      { ok: false, error: "Please select what you are interested in." },
      { status: 400 }
    );
  }

  const record = {
    fullName,
    email,
    phone,
    college,
    yearOfStudy,
    interest,
    message,
    submittedAt: new Date(now).toISOString(),
    source: "hingeout-landing",
  };

  const webhookUrl = process.env.GOOGLE_SHEET_WEBHOOK_URL?.trim();

  if (!webhookUrl) {
    console.info(
      "[early-access] GOOGLE_SHEET_WEBHOOK_URL is not set; logging submission locally:",
      record
    );
    return NextResponse.json({
      ok: true,
      mode: "local",
      message: "You are on the early-access list.",
    });
  }

  try {
    const webhookResponse = await fetch(webhookUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(record),
      redirect: "follow",
    });

    if (!webhookResponse.ok) {
      console.error(
        "[early-access] Webhook returned non-OK status:",
        webhookResponse.status
      );
      return NextResponse.json(
        {
          ok: false,
          error:
            "We could not save your signup right now. Please try again in a moment.",
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      mode: "webhook",
      message: "You are on the early-access list.",
    });
  } catch (error) {
    console.error("[early-access] Failed to forward to webhook:", error);
    return NextResponse.json(
      {
        ok: false,
        error:
          "Network error while submitting your signup. Please try again shortly.",
      },
      { status: 502 }
    );
  }
}
