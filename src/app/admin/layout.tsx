import { AppFrame } from "@/components/shell/AppFrame";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AppFrame kind="admin">{children}</AppFrame>;
}
