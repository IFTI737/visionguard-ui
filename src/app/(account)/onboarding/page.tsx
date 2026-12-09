import type { Metadata } from "next";
import { getPlans } from "@/lib/api";
import { PageHeader } from "@/components/ui/PageHeader";
import { OnboardingForm } from "@/components/account/OnboardingForm";

export const metadata: Metadata = { title: "Add a site" };

export default async function OnboardingPage() {
  const plans = await getPlans();
  return (
    <>
      <PageHeader title="Add a site" description="Tell us about the place you want to watch. You can change all of this later." />
      <OnboardingForm plans={plans.map((p) => ({ code: p.code, name: p.name, price: p.priceMinor, cameras: p.cameraLimit }))} />
    </>
  );
}
