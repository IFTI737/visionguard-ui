import Link from "next/link";
import type { Metadata } from "next";
import { AuthHeading } from "@/components/auth/AuthHeading";
import { SimpleForm } from "@/components/auth/SimpleForm";

export const metadata: Metadata = { title: "Reset your password" };

export default function ForgotPasswordPage() {
  return (
    <>
      <AuthHeading title="Reset your password" body={<>Remembered it? <Link href="/login" className="font-medium text-brand-dark underline-offset-4 hover:underline">Log in</Link></>} />
      <SimpleForm submit="Send reset link"
        fields={[{ name: "email", label: "Email", type: "email", defaultValue: "rahim.owner@demo.com", autoComplete: "email" }]}
        done={<>If an account uses that email, a reset link is on its way. In this demo, <Link href="/reset-password" className="font-medium text-brand-dark underline-offset-4 hover:underline">open the reset page</Link>.</>}
      />
    </>
  );
}
