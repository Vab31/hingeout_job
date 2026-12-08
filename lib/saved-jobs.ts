"use client";

import { useCallback, useSyncExternalStore } from "react";

const STORAGE_KEY = "hingeout_saved_jobs";
const CHANGE_EVENT = "hingeout:saved-jobs";
const EMPTY_SLUGS: string[] = [];

let cachedRaw: string | null = null;
let cachedParsed: string[] = EMPTY_SLUGS;

export function readSavedSlugs(): string[] {
  if (typeof window === "undefined") return EMPTY_SLUGS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw === cachedRaw) return cachedParsed;
    cachedRaw = raw;
    if (!raw) {
      cachedParsed = EMPTY_SLUGS;
      return cachedParsed;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      cachedParsed = parsed.filter((item): item is string => typeof item === "string");
      return cachedParsed;
    }
  } catch {
    // Ignore storage quota or JSON parse failures
  }
  cachedParsed = EMPTY_SLUGS;
  return EMPTY_SLUGS;
}

export function replaceSavedSlugs(next: string[]): void {
  writeSavedSlugs(Array.from(new Set(next)));
}

function writeSavedSlugs(next: string[]) {
  if (typeof window === "undefined") return;
  try {
    const serialized = JSON.stringify(next);
    window.localStorage.setItem(STORAGE_KEY, serialized);
    cachedRaw = serialized;
    cachedParsed = next;
    window.dispatchEvent(new Event(CHANGE_EVENT));
  } catch {
    // Ignore storage write errors in restricted browsing modes
  }
}

function subscribe(callback: () => void) {
  if (typeof window === "undefined") return () => {};
  const onStorage = (event: StorageEvent) => {
    if (!event.key || event.key === STORAGE_KEY) callback();
  };
  const onCustom = () => callback();

  window.addEventListener("storage", onStorage);
  window.addEventListener(CHANGE_EVENT, onCustom);
  return () => {
    window.removeEventListener("storage", onStorage);
    window.removeEventListener(CHANGE_EVENT, onCustom);
  };
}

function getServerSnapshot(): string[] {
  return EMPTY_SLUGS;
}

export function useSavedJobs() {
  const savedSlugs = useSyncExternalStore(subscribe, readSavedSlugs, getServerSnapshot);

  const isSaved = useCallback(
    (slug: string) => savedSlugs.includes(slug),
    [savedSlugs],
  );

  const toggleSaved = useCallback((slug: string): boolean => {
    const current = readSavedSlugs();
    const exists = current.includes(slug);
    const next = exists ? current.filter((item) => item !== slug) : [slug, ...current];
    writeSavedSlugs(next);
    return !exists;
  }, []);

  const clearSaved = useCallback(() => {
    writeSavedSlugs(EMPTY_SLUGS);
  }, []);

  return {
    savedSlugs,
    savedCount: savedSlugs.length,
    isSaved,
    toggleSaved,
    clearSaved,
  };
}
