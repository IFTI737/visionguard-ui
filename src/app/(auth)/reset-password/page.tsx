import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthForm, type AuthField } from "@/components/auth/AuthForm";
import { AuthHeading } from "@/components/auth/AuthHeading";

export const metadata: Metadata = { title: "Choose a new password" };

// 1. DATA
const FIELDS: AuthField[] = [
  { name: "email", label: "Email", type: "email", autoComplete: "email", demo: "rahim.owner@demo.com" },
  { name: "code", label: "Code from the email", type: "code", autoComplete: "one-time-code", demo: "482913" },
  { name: "newPassword", label: "New password", type: "password", autoComplete: "new-password", demo: "N3wPassw0rd!", hint: "At least 8 characters." },
];

// 2. THE PAGE
export default function ResetPasswordPage() {
  return (
    <>
      <AuthHeading title="Choose a new password" body={"If an account uses that email, a 6-digit code is on its way. You will be logged out everywhere else."} />
      <Suspense>
        <AuthForm action="reset-password" submit="Save password" fields={FIELDS} next="/login?ended=password" />
      </Suspense>
    </>
  );
}
