import { AppFrame } from "@/components/shell/AppFrame";

export default function AccountLayout({ children }: { children: React.ReactNode }) {
  return <AppFrame kind="account">{children}</AppFrame>;
}
