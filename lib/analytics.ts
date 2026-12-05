export type TimeframeKey = "7d" | "30d" | "all";

export interface TrackingEventRecord {
  timestamp: string;
  event: string;
  slug: string;
  jobTitle: string;
  company: string;
  label: string;
  targetUrl: string;
  ref: string;
  utmMedium: string;
  utmCampaign: string;
  referrer: string;
  path: string;
  userAgent: string;
  visitorId?: string;
}

export interface DailyVisitPoint {
  date: string;
  visits: number;
  applyClicks: number;
}

export interface PageBreakdownRow {
  path: string;
  title: string;
  visits: number;
  uniqueVisitors: number;
  applyClicks: number;
  shareClicks: number;
}

export interface SourceBreakdownRow {
  source: string;
  visits: number;
}

export interface LivePageBreakdown {
  path: string;
  title: string;
  visitors: number;
}

export interface LiveNowSummary {
  activeVisitors: number;
  windowMinutes: number;
  activePages: LivePageBreakdown[];
}

export interface AnalyticsSummary {
  timeframe: TimeframeKey;
  totalEvents: number;
  totalVisits: number;
  uniqueVisitors: number | null;
  homeVisits: number;
  jobsIndexVisits: number;
  jobDetailVisits: number;
  applyClicks: number;
  shareClicks: number;
  applyRatePct: number;
  liveNow: LiveNowSummary;
  dailySeries: DailyVisitPoint[];
  topPages: PageBreakdownRow[];
  topSources: SourceBreakdownRow[];
  recentEvents: TrackingEventRecord[];
}

const MAX_LOCAL_EVENTS = 1000;
const LIVE_WINDOW_MINUTES = 5;
const LIVE_WINDOW_MS = LIVE_WINDOW_MINUTES * 60 * 1000;

const localEventsBuffer: TrackingEventRecord[] = [];
const liveVisitorsMap = new Map<
  string,
  { lastSeenMs: number; path: string; title: string }
>();

export function touchLiveVisitor(
  visitorId: string,
  path: string,
  title?: string,
  nowMs = Date.now()
): void {
  const key = visitorId.trim();
  if (!key) return;

  liveVisitorsMap.set(key, {
    lastSeenMs: nowMs,
    path: path || "/",
    title:
      title ||
      (path === "/"
        ? "Home (/)"
        : path === "/jobs"
          ? "Jobs Directory (/jobs)"
          : path || "/"),
  });

  // Prune expired presence entries periodically.
  if (liveVisitorsMap.size > 500) {
    const cutoff = nowMs - LIVE_WINDOW_MS;
    for (const [id, entry] of liveVisitorsMap.entries()) {
      if (entry.lastSeenMs < cutoff) {
        liveVisitorsMap.delete(id);
      }
    }
  }
}

export function appendLocalTrackingEvent(record: TrackingEventRecord): void {
  localEventsBuffer.push(record);
  if (localEventsBuffer.length > MAX_LOCAL_EVENTS) {
    localEventsBuffer.splice(0, localEventsBuffer.length - MAX_LOCAL_EVENTS);
  }
}

export function getLocalTrackingEvents(): TrackingEventRecord[] {
  return [...localEventsBuffer];
}

function getTimeframeCutoffMs(timeframe: TimeframeKey, nowMs: number): number {
  if (timeframe === "7d") return nowMs - 7 * 24 * 60 * 60 * 1000;
  if (timeframe === "30d") return nowMs - 30 * 24 * 60 * 60 * 1000;
  return 0;
}

function normalizeSource(record: TrackingEventRecord): string {
  if (record.ref) return record.ref.toLowerCase();
  if (record.referrer) {
    try {
      const host = new URL(record.referrer).hostname.replace(/^www\./, "");
      if (host) return host;
    } catch {
      return record.referrer;
    }
  }
  return "direct";
}

function isVisitEvent(eventName: string): boolean {
  return eventName === "page_view" || eventName === "job_view";
}

function getPageDisplayTitle(record: TrackingEventRecord): string {
  if (record.jobTitle) {
    return record.company
      ? `${record.jobTitle} (${record.company})`
      : record.jobTitle;
  }
  if (record.path === "/") return "Home (/)";
  if (record.path === "/jobs") return "Jobs Directory (/jobs)";
  return record.path || "/";
}

export function summarizeTrackingEvents(
  events: TrackingEventRecord[],
  timeframe: TimeframeKey = "30d",
  nowMs = Date.now()
): AnalyticsSummary {
  const cutoffMs = getTimeframeCutoffMs(timeframe, nowMs);

  const filtered = events.filter((item) => {
    if (!item.timestamp) return timeframe === "all";
    const parsed = Date.parse(item.timestamp);
    if (Number.isNaN(parsed)) return timeframe === "all";
    return parsed >= cutoffMs;
  });

  let totalVisits = 0;
  let homeVisits = 0;
  let jobsIndexVisits = 0;
  let jobDetailVisits = 0;
  let applyClicks = 0;
  let shareClicks = 0;

  const uniqueVisitorSet = new Set<string>();
  const dailyMap = new Map<string, DailyVisitPoint>();
  const pageMap = new Map<
    string,
    {
      path: string;
      title: string;
      visits: number;
      visitors: Set<string>;
      applyClicks: number;
      shareClicks: number;
    }
  >();
  const sourceMap = new Map<string, number>();

  for (const item of filtered) {
    const dateKey = item.timestamp ? item.timestamp.slice(0, 10) : "";
    if (dateKey && !dailyMap.has(dateKey)) {
      dailyMap.set(dateKey, { date: dateKey, visits: 0, applyClicks: 0 });
    }

    const pageKey = item.path || (item.slug ? `/jobs/${item.slug}` : "/");
    let pageEntry = pageMap.get(pageKey);
    if (!pageEntry) {
      pageEntry = {
        path: pageKey,
        title: getPageDisplayTitle(item),
        visits: 0,
        visitors: new Set<string>(),
        applyClicks: 0,
        shareClicks: 0,
      };
      pageMap.set(pageKey, pageEntry);
    } else if (item.jobTitle && pageEntry.title === pageKey) {
      pageEntry.title = getPageDisplayTitle(item);
    }

    if (isVisitEvent(item.event)) {
      totalVisits += 1;
      pageEntry.visits += 1;

      if (pageKey === "/") homeVisits += 1;
      else if (pageKey === "/jobs") jobsIndexVisits += 1;
      else if (pageKey.startsWith("/jobs/")) jobDetailVisits += 1;

      if (item.visitorId) {
        uniqueVisitorSet.add(item.visitorId);
        pageEntry.visitors.add(item.visitorId);
      }

      if (dateKey) {
        const day = dailyMap.get(dateKey);
        if (day) day.visits += 1;
      }

      const source = normalizeSource(item);
      sourceMap.set(source, (sourceMap.get(source) ?? 0) + 1);
    } else if (item.event === "job_apply_click") {
      applyClicks += 1;
      pageEntry.applyClicks += 1;
      if (dateKey) {
        const day = dailyMap.get(dateKey);
        if (day) day.applyClicks += 1;
      }
    } else if (item.event === "job_share_click") {
      shareClicks += 1;
      pageEntry.shareClicks += 1;
    }
  }

  const dailySeries = Array.from(dailyMap.values())
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-14);

  const topPages: PageBreakdownRow[] = Array.from(pageMap.values())
    .map((entry) => ({
      path: entry.path,
      title: entry.title,
      visits: entry.visits,
      uniqueVisitors: entry.visitors.size,
      applyClicks: entry.applyClicks,
      shareClicks: entry.shareClicks,
    }))
    .sort((a, b) => b.visits - a.visits || b.applyClicks - a.applyClicks)
    .slice(0, 15);

  const topSources: SourceBreakdownRow[] = Array.from(sourceMap.entries())
    .map(([source, visits]) => ({ source, visits }))
    .sort((a, b) => b.visits - a.visits)
    .slice(0, 10);

  const recentEvents = [...filtered]
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    .slice(0, 20);

  const applyRatePct =
    totalVisits > 0 ? Math.round((applyClicks / totalVisits) * 1000) / 10 : 0;

  // Compute live visitors over the last 5 minutes by merging Sheet events and in-memory heartbeats.
  const liveCutoffMs = nowMs - LIVE_WINDOW_MS;
  const activeByVisitor = new Map<
    string,
    { lastSeenMs: number; path: string; title: string }
  >();

  for (const item of events) {
    if (!item.visitorId || !item.timestamp) continue;
    const seenMs = Date.parse(item.timestamp);
    if (Number.isNaN(seenMs) || seenMs < liveCutoffMs) continue;
    const pathKey = item.path || (item.slug ? `/jobs/${item.slug}` : "/");
    const existing = activeByVisitor.get(item.visitorId);
    if (!existing || seenMs > existing.lastSeenMs) {
      activeByVisitor.set(item.visitorId, {
        lastSeenMs: seenMs,
        path: pathKey,
        title: getPageDisplayTitle(item),
      });
    }
  }

  for (const [id, entry] of liveVisitorsMap.entries()) {
    if (entry.lastSeenMs < liveCutoffMs) {
      liveVisitorsMap.delete(id);
      continue;
    }
    const existing = activeByVisitor.get(id);
    if (!existing || entry.lastSeenMs > existing.lastSeenMs) {
      activeByVisitor.set(id, entry);
    }
  }

  const activePageMap = new Map<string, LivePageBreakdown>();
  for (const entry of activeByVisitor.values()) {
    const existing = activePageMap.get(entry.path);
    if (existing) {
      existing.visitors += 1;
    } else {
      activePageMap.set(entry.path, {
        path: entry.path,
        title: entry.title,
        visitors: 1,
      });
    }
  }

  const activePages = Array.from(activePageMap.values()).sort(
    (a, b) => b.visitors - a.visitors
  );

  return {
    timeframe,
    totalEvents: filtered.length,
    totalVisits,
    uniqueVisitors: uniqueVisitorSet.size > 0 ? uniqueVisitorSet.size : null,
    homeVisits,
    jobsIndexVisits,
    jobDetailVisits,
    applyClicks,
    shareClicks,
    applyRatePct,
    liveNow: {
      activeVisitors: activeByVisitor.size,
      windowMinutes: LIVE_WINDOW_MINUTES,
      activePages,
    },
    dailySeries,
    topPages,
    topSources,
    recentEvents,
  };
}
