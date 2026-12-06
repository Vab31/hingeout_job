import { ChevronRight } from "lucide-react";

interface FaqItem {
  question: string;
  answer: string;
}

const FAQ_ITEMS: FaqItem[] = [
  {
    question: "Is Hingeout free for job seekers?",
    answer:
      "Yes. Browsing open jobs, off-campus drives, internships, and subscribing to job alerts on Hingeout is completely free for students and early-career candidates.",
  },
  {
    question: "How do I apply to listed jobs and internships?",
    answer:
      "Open any role card to view eligibility, skills, and compensation details, then click the direct Apply link to submit your application on the company's official careers page.",
  },
  {
    question: "Who are these opportunities for?",
    answer:
      "College students, freshers (2025/2026 grads), interns, and early-career engineers or analysts looking for verified off-campus and full-time openings.",
  },
  {
    question: "What happens after I sign up for job alerts?",
    answer:
      "Your preferences are sent to our team so we can notify you by email when new off-campus drives, internships, and early-career roles matching your profile are posted.",
  },
  {
    question: "Why do some older listings show as Closed?",
    answer:
      "Once a role passes its application deadline or closes, we mark it as Closed so you never waste time applying to expired links, while keeping the page archived for reference.",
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
