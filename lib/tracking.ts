export type JobTrackEvent = "job_view" | "job_apply_click" | "job_share_click";

export interface TrackJobEventInput {
  event: JobTrackEvent;
  slug: string;
  label?: string;
  targetUrl?: string;
}

const recentViewTimestamps = new Map<string, number>();
const VIEW_DEDUPE_MS = 2000;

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

/** Sends a non-blocking job view or click event to `/api/track`. */
export function trackJobEvent({
  event,
  slug,
  label,
  targetUrl,
}: TrackJobEventInput): void {
  if (typeof window === "undefined") return;

  if (event === "job_view") {
    const now = Date.now();
    const lastSent = recentViewTimestamps.get(slug) ?? 0;
    if (now - lastSent < VIEW_DEDUPE_MS) return;
    recentViewTimestamps.set(slug, now);
  }

  const params = new URLSearchParams(window.location.search);
  const ref = params.get("ref") || params.get("utm_source") || "";
  const utmMedium = params.get("utm_medium") || "";
  const utmCampaign = params.get("utm_campaign") || "";

  const payload = JSON.stringify({
    event,
    slug,
    label: label ?? "",
    targetUrl: targetUrl ?? "",
    ref,
    utmMedium,
    utmCampaign,
    referrer: document.referrer || "",
    path: window.location.pathname,
  });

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
