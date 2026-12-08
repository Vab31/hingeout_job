import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AccountWorkspace } from "@/components/AccountWorkspace";
import { getCurrentUserSession, toPublicUserProfile } from "@/lib/auth";
import { findUserByIdFromMongo } from "@/lib/mongodb";

export const metadata: Metadata = {
  title: "My Account",
  description:
    "Manage your saved jobs, application tracker, and field alert preferences on HingeOut.",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AccountPage() {
  const session = await getCurrentUserSession();
  if (!session) {
    redirect("/login?next=/account");
  }

  const lookup = await findUserByIdFromMongo(session.userId);
  if (!lookup.ok || !lookup.user) {
    redirect("/login?next=/account");
  }

  return (
    <div className="bg-[#F8FAFC] py-10 sm:py-14">
      <section className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <AccountWorkspace initialUser={toPublicUserProfile(lookup.user)} />
      </section>
    </div>
  );
}
