import { NextRequest, NextResponse } from "next/server";
import { getJobBySlug } from "@/data/jobs";
import {
  type ApplicationStatus,
  getCurrentUserSession,
  VALID_APPLICATION_STATUSES,
} from "@/lib/auth";
import { sanitizeField } from "@/lib/api-utils";
import {
  isMongoConfigured,
  removeUserSavedJobInMongo,
  upsertUserSavedJobInMongo,
} from "@/lib/mongodb";

export async function PUT(request: NextRequest) {
  const session = await getCurrentUserSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Sign in to sync saved jobs." },
      { status: 401 },
    );
  }

  if (!isMongoConfigured()) {
    return NextResponse.json(
      { ok: false, error: "MONGODB_URI is not configured." },
      { status: 500 },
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

  const slug = sanitizeField(body.slug, 160);
  if (!slug || !getJobBySlug(slug)) {
    return NextResponse.json(
      { ok: false, error: "Unknown job listing." },
      { status: 400 },
    );
  }

  const rawStatus = sanitizeField(body.status, 30);
  const status: ApplicationStatus = VALID_APPLICATION_STATUSES.has(
    rawStatus as ApplicationStatus,
  )
    ? (rawStatus as ApplicationStatus)
    : "saved";
  const note = sanitizeField(body.note, 300);

  const savedJobs = await upsertUserSavedJobInMongo(
    session.userId,
    slug,
    status,
    note,
    new Date().toISOString(),
  );

  if (!savedJobs) {
    return NextResponse.json(
      { ok: false, error: "Could not save job to your account." },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true, savedJobs });
}

export async function DELETE(request: NextRequest) {
  const session = await getCurrentUserSession();
  if (!session) {
    return NextResponse.json(
      { ok: false, error: "Sign in to sync saved jobs." },
      { status: 401 },
    );
  }

  if (!isMongoConfigured()) {
    return NextResponse.json(
      { ok: false, error: "MONGODB_URI is not configured." },
      { status: 500 },
    );
  }

  let slug = sanitizeField(request.nextUrl.searchParams.get("slug"), 160);
  if (!slug) {
    try {
      const body = (await request.json()) as Record<string, unknown>;
      slug = sanitizeField(body.slug, 160);
    } catch {
      // Ignore empty body
    }
  }

  if (!slug) {
    return NextResponse.json(
      { ok: false, error: "Missing job slug." },
      { status: 400 },
    );
  }

  const savedJobs = await removeUserSavedJobInMongo(
    session.userId,
    slug,
    new Date().toISOString(),
  );

  if (!savedJobs) {
    return NextResponse.json(
      { ok: false, error: "Could not remove saved job." },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true, savedJobs });
}
