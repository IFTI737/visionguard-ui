import type { Metadata } from "next";
import { AuthHeading } from "@/components/auth/AuthHeading";
import { SimpleForm } from "@/components/auth/SimpleForm";

export const metadata: Metadata = { title: "Two-step check" };

export default function TwoFactorPage() {
  return (
    <>
      <AuthHeading title="Enter your 2FA code" body="Open your authenticator app and type the 6-digit code for VisionGuard." />
      <SimpleForm submit="Continue" next="/sites" signInAs="owner"
        fields={[{ name: "code", label: "Code", defaultValue: "106 552", inputMode: "numeric", autoComplete: "one-time-code" }]} />
    </>
  );
}
