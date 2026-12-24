import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { AuthForm, type AuthField } from "@/components/auth/AuthForm";
import { AuthHeading } from "@/components/auth/AuthHeading";

export const metadata: Metadata = { title: "Create your account" };

// 1. DATA
const FIELDS: AuthField[] = [
  { name: "name", label: "Full name", autoComplete: "name", demo: "Rahim Uddin" },
  { name: "email", label: "Email", type: "email", autoComplete: "email", demo: "rahim.owner@demo.com" },
  { name: "password", label: "Password", type: "password", autoComplete: "new-password", demo: "Passw0rd!demo", hint: "At least 8 characters." },
];

// 2. THE PAGE
export default function RegisterPage() {
  return (
    <>
      <AuthHeading title="Create your account" body={<>Already have one? <Link href="/login" className="font-medium text-brand-dark underline-offset-4 hover:underline">Log in</Link></>} />
      <Suspense>
        <AuthForm action="register" submit="Create account" fields={FIELDS} next="/verify-email" />
      </Suspense>
    </>
  );
}
