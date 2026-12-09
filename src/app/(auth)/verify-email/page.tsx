import type { Metadata } from "next";
import { AuthHeading } from "@/components/auth/AuthHeading";
import { SimpleForm } from "@/components/auth/SimpleForm";
import { ResendCode } from "@/components/auth/ResendCode";

export const metadata: Metadata = { title: "Verify your email" };

export default function VerifyEmailPage() {
  return (
    <>
      <AuthHeading title="Check your email" body="We sent a 6-digit code to rahim.owner@demo.com. It expires in 10 minutes." />
      <SimpleForm submit="Verify email" next="/onboarding" signInAs="owner"
        fields={[{ name: "code", label: "Code", defaultValue: "482913", inputMode: "numeric", autoComplete: "one-time-code" }]} />
      <ResendCode />
    </>
  );
}
