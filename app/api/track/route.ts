import { NextRequest, NextResponse } from "next/server";
import { getJobBySlug } from "@/data/jobs";
import {
  appendLocalTrackingEvent,
  touchLiveVisitor,
  type TrackingEventRecord,
} from "@/lib/analytics";
import { createRateLimiter, getClientIp, sanitizeField } from "@/lib/api-utils";

const VALID_EVENTS = new Set([
  "page_view",
  "job_view",
  "job_apply_click",
  "job_share_click",
  "heartbeat",
]);

const isRateLimited = createRateLimiter(10 * 60 * 1000, 120);

export async function POST(request: NextRequest) {
  const now = Date.now();
  const clientIp = getClientIp(request);
  const rateCheck = isRateLimited(clientIp, now);

  if (rateCheck.limited) {
    return NextResponse.json(
      { ok: false, error: "Too many tracking requests." },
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

  const event = sanitizeField(body.event, 40);
  const slug = sanitizeField(body.slug, 160);
  const path = sanitizeField(body.path, 240);

  if (!VALID_EVENTS.has(event)) {
    return NextResponse.json(
      { ok: false, error: "Invalid tracking event." },
      { status: 400 }
    );
  }

  const visitorId = sanitizeField(body.visitorId, 80);

  if (event === "heartbeat") {
    if (!path || !path.startsWith("/")) {
      return NextResponse.json(
        { ok: false, error: "Invalid page path." },
        { status: 400 }
      );
    }

    let heartbeatTitle: string | undefined;
    if (path.startsWith("/jobs/")) {
      const slugFromPath = path.slice("/jobs/".length);
      const job = getJobBySlug(slugFromPath);
      if (job) {
        heartbeatTitle = `${job.title} (${job.company})`;
      }
    }

    touchLiveVisitor(visitorId, path, heartbeatTitle, now);
    return NextResponse.json({
      ok: true,
      mode: "live-presence",
    });
  }

  let resolvedSlug = "";
  let jobTitle = "";
  let company = "";

  if (event === "page_view") {
    if (!path || !path.startsWith("/")) {
      return NextResponse.json(
        { ok: false, error: "Invalid page path." },
        { status: 400 }
      );
    }
  } else {
    const job = slug ? getJobBySlug(slug) : undefined;
    if (!job) {
      return NextResponse.json(
        { ok: false, error: "Unknown job slug." },
        { status: 400 }
      );
    }
    resolvedSlug = job.slug;
    jobTitle = job.title;
    company = job.company;
  }

  const resolvedPath = path || (resolvedSlug ? `/jobs/${resolvedSlug}` : "/");

  const record: TrackingEventRecord = {
    timestamp: new Date(now).toISOString(),
    event,
    slug: resolvedSlug,
    jobTitle,
    company,
    label: sanitizeField(body.label, 120),
    targetUrl: sanitizeField(body.targetUrl, 400),
    ref: sanitizeField(body.ref, 100),
    utmMedium: sanitizeField(body.utmMedium, 100),
    utmCampaign: sanitizeField(body.utmCampaign, 120),
    referrer: sanitizeField(body.referrer, 400),
    path: resolvedPath,
    userAgent: sanitizeField(request.headers.get("user-agent"), 240),
    visitorId,
  };

  touchLiveVisitor(
    visitorId,
    resolvedPath,
    jobTitle ? `${jobTitle} (${company})` : undefined,
    now
  );
  appendLocalTrackingEvent(record);

  const webhookUrl = process.env.GOOGLE_SHEET_TRACKING_WEBHOOK_URL?.trim();

  if (!webhookUrl) {
    console.info(
      "[track] GOOGLE_SHEET_TRACKING_WEBHOOK_URL is not set; logging event locally:",
      record
    );
    return NextResponse.json({
      ok: true,
      mode: "local",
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
        "[track] Webhook returned non-OK status:",
        webhookResponse.status
      );
      return NextResponse.json(
        { ok: false, error: "Failed to forward tracking event." },
        { status: 502 }
      );
    }

    return NextResponse.json({
      ok: true,
      mode: "webhook",
    });
  } catch (error) {
    console.error("[track] Failed to forward to webhook:", error);
    return NextResponse.json(
      { ok: false, error: "Network error while forwarding tracking event." },
      { status: 502 }
    );
  }
}
