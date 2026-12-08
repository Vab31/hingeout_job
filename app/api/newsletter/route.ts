import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { getJobBySlug } from "@/data/jobs";
import { createRateLimiter, getClientIp, sanitizeField } from "@/lib/api-utils";
import { getJobCategory } from "@/lib/jobs-meta";
import {
  isMongoConfigured,
  saveNewsletterSubscriberToMongo,
  unsubscribeNewsletterByToken,
} from "@/lib/mongodb";
import {
  type NewsletterFieldKey,
  type NewsletterRolePreference,
  VALID_NEWSLETTER_FIELDS,
  VALID_ROLE_PREFERENCES,
} from "@/lib/newsletter";

const isRateLimited = createRateLimiter(10 * 60 * 1000, 10);

export async function POST(request: NextRequest) {
  const now = Date.now();
  const clientIp = getClientIp(request);
  const rateCheck = isRateLimited(clientIp, now);

  if (rateCheck.limited) {
    return NextResponse.json(
      {
        ok: false,
        error: "Too many subscription attempts. Please wait a few minutes.",
      },
      {
        status: 429,
        headers: {
          "Retry-After": String(rateCheck.retryAfterSec),
        },
      },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid request payload." },
      { status: 400 },
    );
  }

  // Silently ignore honeypot bot submissions.
  if (sanitizeField(body.website, 200).length > 0) {
    return NextResponse.json({
      ok: true,
      message: "You are subscribed to job updates.",
    });
  }

  const email = sanitizeField(body.email, 160).toLowerCase();
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid email address." },
      { status: 400 },
    );
  }

  const rawFields = Array.isArray(body.fields) ? body.fields : [];
  const fields: NewsletterFieldKey[] = [];
  for (const item of rawFields) {
    if (
      typeof item === "string" &&
      VALID_NEWSLETTER_FIELDS.has(item as NewsletterFieldKey) &&
      !fields.includes(item as NewsletterFieldKey)
    ) {
      fields.push(item as NewsletterFieldKey);
    }
  }

  if (fields.length === 0) {
    return NextResponse.json(
      { ok: false, error: "Please select at least one job field." },
      { status: 400 },
    );
  }

  const rawRolePref = sanitizeField(body.rolePreference, 30);
  const rolePreference: NewsletterRolePreference = VALID_ROLE_PREFERENCES.has(
    rawRolePref as NewsletterRolePreference,
  )
    ? (rawRolePref as NewsletterRolePreference)
    : "both";

  const requestedSlug = sanitizeField(body.sourceJobSlug, 160);
  const matchedJob = requestedSlug ? getJobBySlug(requestedSlug) : undefined;

  const sourceJobSlug = matchedJob?.slug ?? "";
  const sourceJobTitle = matchedJob?.title ?? "";
  const sourceCompany = matchedJob?.company ?? "";
  const sourceCategory = matchedJob ? getJobCategory(matchedJob) : "";
  const nowIso = new Date(now).toISOString();

  if (!isMongoConfigured()) {
    console.info(
      "[newsletter] MONGODB_URI is not set; logging newsletter subscription locally:",
      {
        email,
        fields,
        rolePreference,
        sourceJobSlug,
        sourceCategory,
        createdAt: nowIso,
      },
    );
    return NextResponse.json({
      ok: true,
      mode: "local",
      fields,
      message: "You are subscribed to job updates.",
    });
  }

  const unsubscribeToken = randomBytes(24).toString("hex");
  const result = await saveNewsletterSubscriberToMongo({
    email,
    fields,
    rolePreference,
    sourceJobSlug,
    sourceJobTitle,
    sourceCompany,
    sourceCategory,
    unsubscribeToken,
    nowIso,
  });

  if (!result.saved) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "We could not save your subscription right now. Please try again shortly.",
      },
      { status: 502 },
    );
  }

  return NextResponse.json({
    ok: true,
    mode: "mongodb",
    isNew: result.isNew,
    fields,
    message: result.isNew
      ? "Subscribed! You'll get new matching openings in your inbox."
      : "Preferences updated! Your new field selections are saved.",
  });
}

export async function GET(request: NextRequest) {
  const token = sanitizeField(
    request.nextUrl.searchParams.get("unsubscribe"),
    100,
  );

  if (!token) {
    return NextResponse.json(
      { ok: false, error: "Missing unsubscribe token." },
      { status: 400 },
    );
  }

  if (!isMongoConfigured()) {
    return NextResponse.json({
      ok: true,
      mode: "local",
      message: "Unsubscribed (local mode).",
    });
  }

  const updated = await unsubscribeNewsletterByToken(token);
  if (!updated) {
    return new NextResponse(
      "<!doctype html><html><body style='font-family:system-ui,sans-serif;padding:40px;max-width:520px;margin:auto'><h1>Link expired or invalid</h1><p>We could not find an active subscription for this link.</p></body></html>",
      {
        status: 404,
        headers: { "Content-Type": "text/html; charset=utf-8" },
      },
    );
  }

  return new NextResponse(
    "<!doctype html><html><body style='font-family:system-ui,sans-serif;padding:40px;max-width:520px;margin:auto'><h1>Unsubscribed</h1><p>You have been unsubscribed from HingeOut job newsletter updates.</p></body></html>",
    {
      status: 200,
      headers: { "Content-Type": "text/html; charset=utf-8" },
    },
  );
}
