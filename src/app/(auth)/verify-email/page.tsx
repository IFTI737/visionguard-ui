import { Suspense } from "react";
import type { Metadata } from "next";
import { isLive } from "@/lib/data-source";
import { AuthForm, type AuthField, ResendCode } from "@/components/auth/AuthForm";
import { AuthHeading } from "@/components/auth/AuthHeading";

export const metadata: Metadata = { title: "Check your email" };

// 1. DATA
const FIELDS: AuthField[] = [
  { name: "email", label: "Email", type: "email", autoComplete: "email", demo: "rahim.owner@demo.com" },
  { name: "code", label: "Code", type: "code", autoComplete: "one-time-code", demo: "482913" },
];

// 2. THE PAGE
export default function VerifyEmailPage() {
  return (
    <>
      <AuthHeading title="Check your email" body={"We sent you a 6-digit code. It works for 10 minutes."} />
      <Suspense>
        <AuthForm action="verify-email" submit="Confirm email" fields={FIELDS} next={isLive ? "/login?ended=verified" : "/onboarding"} demoSignIn="owner" />
      </Suspense>
      <ResendCode />
    </>
  );
}
