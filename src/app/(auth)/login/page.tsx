import Link from "next/link";
import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthHeading } from "@/components/auth/AuthHeading";
import { LoginForm } from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: "Log in" };

export default function LoginPage() {
  return (
    <>
      <AuthHeading title="Welcome back" body={<>New to VisionGuard? <Link href="/register" className="font-medium text-brand-dark underline-offset-4 hover:underline">Create an account</Link></>} />
      <Suspense>
        <LoginForm />
      </Suspense>
    </>
  );
}
