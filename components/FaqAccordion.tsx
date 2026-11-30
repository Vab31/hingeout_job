import { ChevronRight } from "lucide-react";

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "Is it free?",
    answer:
      "Yes. Discovering AI builds, submitting your projects to the weekly board, browsing jobs, and joining early access are completely free for students and builders.",
  },
  {
    question: "When does it launch?",
    answer:
      "We are onboarding our founding student cohort over the next few weeks before opening weekly public leaderboards. Early-access signups get first priority.",
  },
  {
    question: "Who can join?",
    answer:
      "College students, recent grads, and early-career builders shipping AI tools, agents, research demos, or weekend prototypes—whether it is your first build or your tenth.",
  },
  {
    question: "What happens after I sign up?",
    answer:
      "Your details go straight into our onboarding queue, and you can book a quick 15-minute slot with us right on this page so we can match you with launch invites and relevant roles.",
  },
  {
    question: "Can I submit a class project or hackathon build?",
    answer:
      "Absolutely. As long as people can try or inspect what you built (a live demo, repo, or short walkthrough), it belongs on the weekly board.",
  },
];

export function FaqAccordion() {
  return (
    <div className="divide-y divide-slate-800/80 rounded-2xl border border-slate-800/90 bg-[#0e131b]">
      {FAQ_ITEMS.map((item) => (
        <details key={item.question} className="faq-details group">
          <summary className="faq-summary flex min-h-14 cursor-pointer items-center gap-3 px-5 py-4 text-left text-base font-semibold text-slate-100 transition-colors hover:text-sky-300 sm:px-6">
            <ChevronRight
              className="faq-chevron h-4 w-4 shrink-0 text-sky-400"
              aria-hidden="true"
            />
            <span>{item.question}</span>
          </summary>
          <div className="px-5 pb-5 pl-12 text-sm leading-relaxed text-slate-400 sm:px-6 sm:pl-13">
            <p>{item.answer}</p>
          </div>
        </details>
      ))}
    </div>
  );
}
