"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ChevronUp, Flame, Sparkles } from "lucide-react";

interface PreviewBuild {
  id: string;
  rank: number;
  title: string;
  summary: string;
  builder: string;
  tag: string;
  initialVotes: number;
}

const PREVIEW_BUILDS: PreviewBuild[] = [
  {
    id: "lecture-copilot",
    rank: 1,
    title: "LectureGraph",
    summary: "Turns 90-min recorded lectures into interactive concept maps.",
    builder: "Aarav K. · CS '27",
    tag: "Study AI",
    initialVotes: 148,
  },
  {
    id: "pr-review-bot",
    rank: 2,
    title: "DiffSage",
    summary: "Local-first PR reviewer catching edge cases before CI runs.",
    builder: "Maya L. · EECS '26",
    tag: "DevTools",
    initialVotes: 112,
  },
  {
    id: "lab-paper-synth",
    rank: 3,
    title: "CiteCheck",
    summary: "Cross-checks claims in AI drafts against arXiv PDFs.",
    builder: "Devon R. · MS AI",
    tag: "Research",
    initialVotes: 89,
  },
];

export function LeaderboardPreview() {
  const [votedIds, setVotedIds] = useState<Record<string, boolean>>({});

  const toggleVote = (id: string) => {
    setVotedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="relative rounded-2xl border border-slate-800/90 bg-[#0e131b]/95 p-4 shadow-[0_0_60px_-15px_rgba(56,189,248,0.22)] sm:p-5">
      <div className="flex items-center justify-between gap-3 border-b border-slate-800/80 pb-3.5">
        <div className="flex items-center gap-2">
          <Flame className="h-4 w-4 text-sky-400" aria-hidden="true" />
          <span className="text-xs font-semibold tracking-wide text-slate-200">
            Weekly AI Leaderboard
          </span>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full border border-sky-400/30 bg-sky-500/10 px-2.5 py-0.5 text-[11px] font-medium text-sky-300">
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          <span>Preview</span>
        </span>
      </div>

      <ul className="mt-3.5 space-y-2.5" aria-label="Sample weekly AI builds leaderboard">
        {PREVIEW_BUILDS.map((build, index) => {
          const isVoted = Boolean(votedIds[build.id]);
          const count = build.initialVotes + (isVoted ? 1 : 0);

          return (
            <motion.li
              key={build.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.35,
                delay: 0.08 * index,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="flex items-center justify-between gap-3 rounded-xl border border-slate-800/90 bg-[#07090d]/90 p-3.5 transition-colors hover:border-sky-400/35"
            >
              <div className="flex min-w-0 items-start gap-3">
                <span
                  className={`mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
                    build.rank === 1
                      ? "bg-sky-400/20 text-sky-300 ring-1 ring-sky-400/40"
                      : "bg-slate-800/90 text-slate-300"
                  }`}
                >
                  #{build.rank}
                </span>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="text-sm font-semibold text-slate-100">
                      {build.title}
                    </p>
                    <span className="rounded-md border border-slate-800 bg-slate-900 px-1.5 py-0.5 text-[11px] font-medium text-slate-400">
                      {build.tag}
                    </span>
                  </div>
                  <p className="mt-0.5 line-clamp-1 text-xs text-slate-400">
                    {build.summary}
                  </p>
                  <p className="mt-1 text-[11px] text-slate-500">
                    {build.builder}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => toggleVote(build.id)}
                aria-pressed={isVoted}
                aria-label={`Upvote ${build.title}, currently ${count} votes`}
                className={`flex min-h-11 min-w-12 shrink-0 flex-col items-center justify-center rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                  isVoted
                    ? "border-sky-400 bg-sky-400/15 text-sky-300"
                    : "border-slate-800 bg-[#0e131b] text-slate-300 hover:border-sky-400/40 hover:text-sky-200"
                }`}
              >
                <ChevronUp className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{count}</span>
              </button>
            </motion.li>
          );
        })}
      </ul>

      <p className="mt-3 text-center text-[11px] text-slate-500">
        Sample data — rankings reset every Monday at launch.
      </p>
    </div>
  );
}
