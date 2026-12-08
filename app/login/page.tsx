import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AuthForm } from "@/components/AuthForm";
import { getCurrentUserSession } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Sign In",
  description:
    "Sign in or create a free HingeOut student account to sync saved jobs, track applications, and manage field alerts.",
};

export default async function LoginPage() {
  const session = await getCurrentUserSession();
  if (session) {
    redirect("/account");
  }

  return (
    <div className="bg-[#F8FAFC] py-12 sm:py-16">
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-md text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#4F46E5]">
            Student Workspace
          </p>
          <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-[#0F172A]">
            Save jobs &amp; track applications
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-[#475569]">
            Sync bookmarked roles across devices, track where you&apos;ve
            applied, and customize Tech, Finance, or Non-Tech job alerts.
          </p>
        </div>

        <div className="mt-8">
          <Suspense
            fallback={
              <div className="mx-auto h-96 max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-8 shadow-xs" />
            }
          >
            <AuthForm />
          </Suspense>
        </div>
      </section>
    </div>
  );
}
