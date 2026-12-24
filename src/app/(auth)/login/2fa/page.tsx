import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthForm, type AuthField } from "@/components/auth/AuthForm";
import { AuthHeading } from "@/components/auth/AuthHeading";

export const metadata: Metadata = { title: "Enter your code" };

// 1. DATA
const FIELDS: AuthField[] = [
  { name: "code", label: "Code", type: "code", autoComplete: "one-time-code", demo: "106552" },
];

// 2. THE PAGE
export default function TwoFactorPage() {
  return (
    <>
      <AuthHeading title="Enter your code" body={"Two-step login is on. We emailed you a 6-digit code; it works for 5 minutes."} />
      <Suspense>
        <AuthForm action="two-factor" submit="Continue" fields={FIELDS} next="/sites" demoSignIn="owner" />
      </Suspense>
    </>
  );
}
