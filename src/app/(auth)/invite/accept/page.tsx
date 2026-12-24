import { Suspense } from "react";
import type { Metadata } from "next";
import { AcceptInviteForm } from "@/components/auth/AcceptInviteForm";
import { AuthHeading } from "@/components/auth/AuthHeading";

export const metadata: Metadata = { title: "Accept invitation" };

export default function AcceptInvitePage() {
  return (
    <>
      <AuthHeading title="Join a site" body="Somebody invited you to help watch their place. Your role and areas are already set." />
      <Suspense>
        <AcceptInviteForm />
      </Suspense>
    </>
  );
}
