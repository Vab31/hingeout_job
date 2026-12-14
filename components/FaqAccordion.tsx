import { ChevronDown } from "lucide-react";

const FAQS: ReadonlyArray<{ question: string; answer: string }> = [
  {
    question: "How does applying through HingeOut work?",
    answer:
      "Every opportunity on HingeOut links directly to the hiring company's official career portal or application page. We never intercept applications or act as a third-party middleman.",
  },
  {
    question: "Are internships and fresher roles verified?",
    answer:
      "Yes. Listings include location, work mode, experience level, and role requirements curated for students, graduates, and early-career engineers.",
  },
  {
    question: "Do I need an account to browse or save jobs?",
    answer:
      "No account is required. You can search, filter, and bookmark roles in your browser immediately, or join our job alerts list to receive curated opportunities by email.",
  },
  {
    question: "How do I get notified about new jobs and internships?",
    answer:
      "Subscribe to the Job Alerts newsletter by field (Tech, Finance, Non-Tech, or Product & Design) or join our official WhatsApp Channel for instant updates when new openings drop.",
  },
];

export function FaqAccordion() {
  return (
    <div className="space-y-3">
      {FAQS.map((item) => (
        <details
          key={item.question}
          className="faq-details group rounded-2xl border border-[#E2E8F0] bg-white px-5 py-4 shadow-xs transition-colors open:border-[#CBD5E1]"
        >
          <summary className="faq-summary flex cursor-pointer list-none items-center justify-between gap-4 text-left text-base font-semibold text-[#0F172A] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F46E5]">
            <span>{item.question}</span>
            <ChevronDown
              aria-hidden="true"
              className="faq-chevron h-4.5 w-4.5 shrink-0 text-[#94A3B8] transition-transform duration-200 group-open:text-[#4F46E5]"
            />
          </summary>
          <p className="mt-3 text-sm leading-relaxed text-[#475569]">
            {item.answer}
          </p>
        </details>
      ))}
    </div>
  );
}
