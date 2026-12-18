import { AuthShell } from "@/components/auth/AuthShell";

/** Sign-in pages share one screen: the 3D camera scene stays put while the form changes. */
export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return <AuthShell>{children}</AuthShell>;
}
