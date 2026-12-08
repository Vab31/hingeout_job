import { randomBytes, randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import {
  attachUserSessionCookie,
  hashPassword,
  toPublicUserProfile,
} from "@/lib/auth";
import {
  createRateLimiter,
  getClientIp,
  parseValidJobSlugs,
  sanitizeField,
} from "@/lib/api-utils";
import {
  createUserInMongo,
  isMongoConfigured,
  saveNewsletterSubscriberToMongo,
} from "@/lib/mongodb";
import {
  parseNewsletterFields,
  parseRolePreference,
} from "@/lib/newsletter";

const isRateLimited = createRateLimiter(15 * 60 * 1000, 10);

export async function POST(request: NextRequest) {
  const now = Date.now();
  const rateCheck = isRateLimited(getClientIp(request), now);
  if (rateCheck.limited) {
    return NextResponse.json(
      {
        ok: false,
        error: "Too many sign-up attempts. Please wait a few minutes.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(rateCheck.retryAfterSec) },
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

  const name = sanitizeField(body.name, 120);
  const email = sanitizeField(body.email, 160).toLowerCase();
  const password = typeof body.password === "string" ? body.password : "";
  const college = sanitizeField(body.college, 160);
  const graduationYear = sanitizeField(body.graduationYear, 40);
  const parsedFields = parseNewsletterFields(body.fields);
  const fields = parsedFields.length > 0 ? parsedFields : (["tech"] as const);
  const rolePreference = parseRolePreference(body.rolePreference);
  const localSavedSlugs = parseValidJobSlugs(body.localSavedSlugs);
  const subscribeAlerts = body.subscribeAlerts !== false;

  if (!name || name.length < 2) {
    return NextResponse.json(
      { ok: false, error: "Please enter your full name." },
      { status: 400 },
    );
  }

  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json(
      { ok: false, error: "Please enter a valid email address." },
      { status: 400 },
    );
  }

  if (password.length < 8 || password.length > 128) {
    return NextResponse.json(
      { ok: false, error: "Password must be between 8 and 128 characters." },
      { status: 400 },
    );
  }

  if (!isMongoConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        error: "MONGODB_URI is not configured on the server.",
      },
      { status: 500 },
    );
  }

  const nowIso = new Date(now).toISOString();
  const userId = randomUUID();
  const userRecord = {
    id: userId,
    name,
    email,
    passwordHash: hashPassword(password),
    college,
    graduationYear,
    fields: [...fields],
    rolePreference,
    savedJobs: localSavedSlugs.map((slug) => ({
      slug,
      status: "saved" as const,
      note: "",
      updatedAt: nowIso,
    })),
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  const created = await createUserInMongo(userRecord);
  if (created.duplicate) {
    return NextResponse.json(
      {
        ok: false,
        error: "An account with this email already exists. Try signing in.",
      },
      { status: 409 },
    );
  }

  if (!created.ok) {
    return NextResponse.json(
      {
        ok: false,
        error: "Could not create your account right now. Please try again.",
      },
      { status: 502 },
    );
  }

  if (subscribeAlerts) {
    await saveNewsletterSubscriberToMongo({
      email,
      fields: [...fields],
      rolePreference,
      sourceJobSlug: "",
      sourceJobTitle: "",
      sourceCompany: "",
      sourceCategory: "Account Sign Up",
      unsubscribeToken: randomBytes(24).toString("hex"),
      nowIso,
    });
  }

  const response = NextResponse.json({
    ok: true,
    user: toPublicUserProfile(userRecord),
  });
  attachUserSessionCookie(response, userRecord.id, userRecord.email);
  return response;
}
