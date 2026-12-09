import type { Metadata } from "next";
import { AuthHeading } from "@/components/auth/AuthHeading";
import { SimpleForm } from "@/components/auth/SimpleForm";

export const metadata: Metadata = { title: "Choose a new password" };

export default function ResetPasswordPage() {
  return (
    <>
      <AuthHeading title="Choose a new password" body="You'll be signed out of every other device." />
      <SimpleForm submit="Save password" next="/login"
        fields={[
          { name: "password", label: "New password", type: "password", defaultValue: "N3wPassw0rd!", autoComplete: "new-password" },
          { name: "confirm", label: "Type it again", type: "password", defaultValue: "N3wPassw0rd!", autoComplete: "new-password" },
        ]} />
    </>
  );
}
