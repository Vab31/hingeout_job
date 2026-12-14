"use client";

import { ArrowUpRight, Bell, Mail, MessageCircle } from "lucide-react";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { NewsletterSubscribeForm } from "@/components/NewsletterSubscribeForm";
import { Button, buttonStyles } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";
import type { JobCategory } from "@/lib/jobs-meta";
import {
  getDefaultNewsletterField,
  NEWSLETTER_FIELD_MAP,
} from "@/lib/newsletter";
import { SITE_CONFIG } from "@/lib/site";

const SUBSCRIBED_KEY = "hingeout_newsletter_subscribed_v1";
const DISMISSED_AT_KEY = "hingeout_newsletter_dismissed_at_v1";
const DISMISS_COOLDOWN_MS = 7 * 24 * 60 * 60 * 1000;
const AUTO_OPEN_DELAY_MS = 6000;
const SUBSCRIBED_CHANGE_EVENT = "hingeout-newsletter-subscribed";

interface JobNewsletterPromptProps {
  jobSlug: string;
  jobTitle: string;
  company: string;
  category: JobCategory;
}

function readLocalFlag(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeLocalFlag(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage errors in restricted browsing modes.
  }
}

function subscribeToSubscribedFlag(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(SUBSCRIBED_CHANGE_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(SUBSCRIBED_CHANGE_EVENT, callback);
  };
}

function getSubscribedSnapshot(): boolean {
  return readLocalFlag(SUBSCRIBED_KEY) === "1";
}

function getSubscribedServerSnapshot(): boolean {
  return false;
}

export function JobNewsletterPrompt({
  jobSlug,
  jobTitle,
  company,
  category,
}: JobNewsletterPromptProps) {
  const defaultField = useMemo(
    () => getDefaultNewsletterField(category, jobTitle),
    [category, jobTitle],
  );

  const alreadySubscribed = useSyncExternalStore(
    subscribeToSubscribedFlag,
    getSubscribedSnapshot,
    getSubscribedServerSnapshot,
  );

  const [open, setOpen] = useState(false);
  const [completedInSession, setCompletedInSession] = useState(false);
  const hasAutoPromptedRef = useRef(false);

  useEffect(() => {
    if (alreadySubscribed || hasAutoPromptedRef.current) return;

    const dismissedRaw = readLocalFlag(DISMISSED_AT_KEY);
    if (dismissedRaw) {
      const dismissedAt = Number(dismissedRaw);
      if (
        Number.isFinite(dismissedAt) &&
        Date.now() - dismissedAt < DISMISS_COOLDOWN_MS
      ) {
        return;
      }
    }

    const triggerOnce = () => {
      if (hasAutoPromptedRef.current) return;
      hasAutoPromptedRef.current = true;
      setOpen(true);
    };

    const timer = window.setTimeout(triggerOnce, AUTO_OPEN_DELAY_MS);

    const handleScroll = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      if (scrollable <= 0) return;
      if (window.scrollY / scrollable >= 0.35) {
        triggerOnce();
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [alreadySubscribed, jobSlug]);

  const handleClose = useCallback(() => {
    setOpen(false);
    if (!completedInSession && readLocalFlag(SUBSCRIBED_KEY) !== "1") {
      writeLocalFlag(DISMISSED_AT_KEY, String(Date.now()));
    }
  }, [completedInSession]);

  const defaultFieldOption = NEWSLETTER_FIELD_MAP[defaultField];

  return (
    <>
      <section className="rounded-2xl border border-[#E2E8F0] bg-gradient-to-b from-[#EEF2FF]/70 to-white p-6 shadow-xs">
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
          <Bell aria-hidden="true" className="h-3.5 w-3.5" />
          <span>Job Alerts</span>
        </div>
        <h2 className="mt-2 text-base font-semibold text-[#0F172A]">
          Get {defaultFieldOption.shortLabel} &amp; fresher alerts
        </h2>
        <p className="mt-1 text-xs leading-relaxed text-[#475569]">
          Receive new verified internships and off-campus drives across Tech,
          Finance, and Non-Tech roles via email or WhatsApp.
        </p>
        <div className="mt-4 space-y-2">
          <Button
            variant={alreadySubscribed ? "softSuccess" : "softPrimary"}
            size="sm"
            fullWidth
            onClick={() => {
              hasAutoPromptedRef.current = true;
              setCompletedInSession(false);
              setOpen(true);
            }}
          >
            <Mail aria-hidden="true" className="h-3.5 w-3.5" />
            <span>
              {alreadySubscribed
                ? "Update email alert preferences"
                : "Subscribe by email"}
            </span>
          </Button>

          <a
            href={SITE_CONFIG.whatsappChannelUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonStyles({
              variant: "softSuccess",
              size: "sm",
              fullWidth: true,
            })}
          >
            <MessageCircle aria-hidden="true" className="h-3.5 w-3.5" />
            <span>Join WhatsApp Channel</span>
            <ArrowUpRight aria-hidden="true" className="h-3.5 w-3.5" />
          </a>
        </div>
      </section>

      <Modal
        open={open}
        onClose={handleClose}
        title="Get fresh job alerts in your inbox"
        description={`Pick the career tracks you care about — starting with roles similar to ${jobTitle} at ${company}.`}
        maxWidthClass="max-w-lg"
      >
        <NewsletterSubscribeForm
          defaultField={defaultField}
          sourceJobSlug={jobSlug}
          submitLabel="Notify me"
          emailInputId="job-newsletter-email"
          showWhatsAppLink
          onSubscribed={() => {
            writeLocalFlag(SUBSCRIBED_KEY, "1");
            window.dispatchEvent(new Event(SUBSCRIBED_CHANGE_EVENT));
            setCompletedInSession(true);
          }}
          secondaryAction={
            <Button variant="ghost" size="sm" onClick={handleClose}>
              {completedInSession ? "Back to job details" : "Maybe later"}
            </Button>
          }
        />
      </Modal>
    </>
  );
}
