import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm, type AuthField } from "@/components/auth/AuthForm";
import { AuthHeading } from "@/components/auth/AuthHeading";

export const metadata: Metadata = { title: "Reset your password" };

// 1. DATA
const FIELDS: AuthField[] = [
  { name: "email", label: "Email", type: "email", autoComplete: "email", demo: "rahim.owner@demo.com" },
];

// 2. THE PAGE
export default function ForgotPasswordPage() {
  return (
    <>
      <AuthHeading title="Reset your password" body={<>Remembered it? <Link href="/login" className="font-medium text-brand-dark underline-offset-4 hover:underline">Log in</Link></>} />
      <Suspense>
        <AuthForm action="forgot-password" submit="Send me a code" fields={FIELDS} next="/reset-password" />
      </Suspense>
    </>
  );
}
