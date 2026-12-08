import {
  createHmac,
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import type {
  NewsletterFieldKey,
  NewsletterRolePreference,
} from "@/lib/newsletter";

export const USER_SESSION_COOKIE = "hingeout_user_session";
const USER_SESSION_TTL_MS = 14 * 24 * 60 * 60 * 1000;

export type ApplicationStatus =
  | "saved"
  | "applied"
  | "interviewing"
  | "offer";

export const VALID_APPLICATION_STATUSES = new Set<ApplicationStatus>([
  "saved",
  "applied",
  "interviewing",
  "offer",
]);

export interface TrackedJobApplication {
  slug: string;
  status: ApplicationStatus;
  note: string;
  updatedAt: string;
}

export interface PublicUserProfile {
  id: string;
  name: string;
  email: string;
  college: string;
  graduationYear: string;
  fields: NewsletterFieldKey[];
  rolePreference: NewsletterRolePreference;
  savedJobs: TrackedJobApplication[];
  createdAt: string;
  updatedAt: string;
}

export interface StoredUserRecord extends PublicUserProfile {
  passwordHash: string;
}

function getAuthSecret(): string {
  return (
    process.env.AUTH_SECRET?.trim() ||
    process.env.DASHBOARD_PASSWORD?.trim() ||
    "hingeout-local-dev-auth-secret"
  );
}

function safeEqualText(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const derived = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  if (!salt || !expectedHex) return false;

  const derived = scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHex, "hex");
  if (derived.length !== expected.length) return false;
  return timingSafeEqual(derived, expected);
}

export function signUserSessionToken(
  userId: string,
  email: string,
  nowMs = Date.now(),
): string {
  const payload = Buffer.from(
    JSON.stringify({
      uid: userId,
      email,
      exp: nowMs + USER_SESSION_TTL_MS,
    }),
  ).toString("base64url");

  const sig = createHmac("sha256", getAuthSecret())
    .update(payload)
    .digest("base64url");

  return `${payload}.${sig}`;
}

export function verifyUserSessionToken(
  token: string,
  nowMs = Date.now(),
): { userId: string; email: string } | null {
  const dotIndex = token.indexOf(".");
  if (dotIndex <= 0) return null;

  const payload = token.slice(0, dotIndex);
  const sig = token.slice(dotIndex + 1);
  if (!payload || !sig) return null;

  const expectedSig = createHmac("sha256", getAuthSecret())
    .update(payload)
    .digest("base64url");

  if (!safeEqualText(sig, expectedSig)) return null;

  try {
    const parsed = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8"),
    ) as { uid?: string; email?: string; exp?: number };

    if (
      typeof parsed.uid !== "string" ||
      typeof parsed.email !== "string" ||
      typeof parsed.exp !== "number" ||
      parsed.exp <= nowMs
    ) {
      return null;
    }

    return { userId: parsed.uid, email: parsed.email };
  } catch {
    return null;
  }
}

export function attachUserSessionCookie(
  response: NextResponse,
  userId: string,
  email: string,
): void {
  const token = signUserSessionToken(userId, email);
  response.cookies.set({
    name: USER_SESSION_COOKIE,
    value: token,
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: Math.floor(USER_SESSION_TTL_MS / 1000),
  });
}

export function clearUserSessionCookie(response: NextResponse): void {
  response.cookies.set({
    name: USER_SESSION_COOKIE,
    value: "",
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

export async function getCurrentUserSession(): Promise<{
  userId: string;
  email: string;
} | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(USER_SESSION_COOKIE)?.value;
  if (!token) return null;
  return verifyUserSessionToken(token);
}

export function toPublicUserProfile(user: StoredUserRecord): PublicUserProfile {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    college: user.college,
    graduationYear: user.graduationYear,
    fields: user.fields,
    rolePreference: user.rolePreference,
    savedJobs: user.savedJobs,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}
