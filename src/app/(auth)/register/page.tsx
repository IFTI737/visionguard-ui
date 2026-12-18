import Link from "next/link";
import type { Metadata } from "next";
import { AuthHeading } from "@/components/auth/AuthHeading";
import { SimpleForm } from "@/components/auth/SimpleForm";

export const metadata: Metadata = { title: "Create an account" };

export default function RegisterPage() {
  return (
    <>
      <AuthHeading title="Create your account" body={<>Already have one? <Link href="/login" className="font-medium text-brand-dark underline-offset-4 hover:underline">Log in</Link></>} />
      <SimpleForm
        submit="Create account"
        next="/verify-email"
        fields={[
          { name: "name", label: "Full name", defaultValue: "Rahim Uddin", autoComplete: "name" },
          { name: "email", label: "Email", type: "email", defaultValue: "rahim.owner@demo.com", autoComplete: "email" },
          { name: "phone", label: "Mobile number", type: "tel", defaultValue: "+880 1711-000111", autoComplete: "tel", hint: "We call this number when an alert is urgent." },
          { name: "password", label: "Password", type: "password", defaultValue: "Passw0rd!demo", autoComplete: "new-password", hint: "At least 8 characters with a number." },
        ]}
      />
    </>
  );
}
