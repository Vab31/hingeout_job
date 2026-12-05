export type TrackEventType =
  | "page_view"
  | "job_view"
  | "job_apply_click"
  | "job_share_click"
  | "heartbeat";

export type JobTrackEvent = TrackEventType;

export interface TrackJobEventInput {
  event: TrackEventType;
  slug?: string;
  label?: string;
  targetUrl?: string;
}

const recentViewTimestamps = new Map<string, number>();
const VIEW_DEDUPE_MS = 2000;
const VISITOR_STORAGE_KEY = "hingeout_vid";

function getOrCreateVisitorId(): string {
  if (typeof window === "undefined") return "";
  try {
    const existing = window.localStorage.getItem(VISITOR_STORAGE_KEY);
    if (existing) return existing;
    const generated =
      typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
        ? crypto.randomUUID()
        : `v_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 10)}`;
    window.localStorage.setItem(VISITOR_STORAGE_KEY, generated);
    return generated;
  } catch {
    return "";
  }
}

/** Appends a `ref` query parameter to shared job URLs so visits can be attributed. */
export function buildTrackedShareUrl(baseUrl: string, refSource: string): string {
  try {
    const parsed = new URL(baseUrl);
    parsed.searchParams.set("ref", refSource);
    return parsed.toString();
  } catch {
    const separator = baseUrl.includes("?") ? "&" : "?";
    return `${baseUrl}${separator}ref=${encodeURIComponent(refSource)}`;
  }
}

function sendTrackingPayload(payload: string): void {
  try {
    if (
      typeof navigator !== "undefined" &&
      typeof navigator.sendBeacon === "function"
    ) {
      const blob = new Blob([payload], { type: "application/json" });
      if (navigator.sendBeacon("/api/track", blob)) {
        return;
      }
    }

    void fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: payload,
      keepalive: true,
    });
  } catch {
    // Never interrupt navigation or UI interactions if tracking fails.
  }
}

/** Sends a non-blocking page view, job view, or click event to `/api/track`. */
export function trackJobEvent({
  event,
  slug = "",
  label = "",
  targetUrl = "",
}: TrackJobEventInput): void {
  if (typeof window === "undefined") return;

  if (event === "job_view" || event === "page_view") {
    const dedupeKey = `${event}:${slug || window.location.pathname}`;
    const now = Date.now();
    const lastSent = recentViewTimestamps.get(dedupeKey) ?? 0;
    if (now - lastSent < VIEW_DEDUPE_MS) return;
    recentViewTimestamps.set(dedupeKey, now);
  }

  const params = new URLSearchParams(window.location.search);
  const ref = params.get("ref") || params.get("utm_source") || "";
  const utmMedium = params.get("utm_medium") || "";
  const utmCampaign = params.get("utm_campaign") || "";

  const payload = JSON.stringify({
    event,
    slug,
    label,
    targetUrl,
    ref,
    utmMedium,
    utmCampaign,
    referrer: document.referrer || "",
    path: window.location.pathname,
    visitorId: getOrCreateVisitorId(),
  });

  sendTrackingPayload(payload);
}

/** Tracks a non-job page visit (e.g. `/` or `/jobs`). */
export function trackPageView(path: string): void {
  trackJobEvent({
    event: "page_view",
    label: path,
  });
}

/** Sends a lightweight presence heartbeat without creating a Sheet log row. */
export function sendPresenceHeartbeat(path: string): void {
  if (typeof window === "undefined") return;
  if (document.visibilityState !== "visible") return;

  const payload = JSON.stringify({
    event: "heartbeat",
    path,
    visitorId: getOrCreateVisitorId(),
  });

  sendTrackingPayload(payload);
}
