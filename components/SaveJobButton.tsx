"use client";

import { Bookmark } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/Toast";
import { useSavedJobs } from "@/lib/saved-jobs";

export interface SaveJobButtonProps {
  slug: string;
  title: string;
  company: string;
  fullWidth?: boolean;
  size?: "sm" | "md" | "lg";
}

export function SaveJobButton({
  slug,
  title,
  company,
  fullWidth = false,
  size = "lg",
}: SaveJobButtonProps) {
  const { isSaved, toggleSaved } = useSavedJobs();
  const { showToast } = useToast();
  const saved = isSaved(slug);

  function handleToggle() {
    const nowSaved = toggleSaved(slug);
    showToast({
      title: nowSaved ? "Saved to your list" : "Removed from saved roles",
      description: `${title} at ${company}`,
      tone: nowSaved ? "success" : "info",
    });

    // Sync to MongoDB if the user is signed in; ignore 401 when browsing anonymously.
    void fetch("/api/account/jobs", {
      method: nowSaved ? "PUT" : "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(
        nowSaved ? { slug, status: "saved", note: "" } : { slug },
      ),
    }).catch(() => undefined);
  }

  return (
    <Button
      type="button"
      variant={saved ? "softPrimary" : "outline"}
      size={size}
      fullWidth={fullWidth}
      aria-pressed={saved}
      onClick={handleToggle}
    >
      <Bookmark
        aria-hidden="true"
        className={`h-4 w-4 ${saved ? "fill-[#4F46E5]" : ""}`}
      />
      <span>{saved ? "Saved role" : "Save role"}</span>
    </Button>
  );
}
