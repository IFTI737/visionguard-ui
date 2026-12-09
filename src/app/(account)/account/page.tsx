import type { Metadata } from "next";
import { getMe } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { ProfileForm } from "@/components/account/ProfileForm";

export const metadata: Metadata = { title: "Profile" };

export default async function ProfilePage() {
  const me = await getMe();
  return (
    <>
      <PageHeader title="Profile" description="How other people on your sites see you." />
      <ProfileForm me={{ name: me.name, email: me.email, phone: me.phone }} />
    </>
  );
}
