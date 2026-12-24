import type { Metadata } from "next";
import { Logo } from "@/components/shell/Logo";
import { AckButton } from "@/components/site/AckButton";
import { isLive } from "@/lib/data-source";

export const metadata: Metadata = { title: "Answer an alert", robots: { index: false } };

export async function generateStaticParams() {
  return [{ token: "demo-al-551" }];
}

/** Opened from Telegram or a notification. The link itself is the permission, so nobody has to log in first. */
export default async function AckPage({ params }: PageProps<"/ack/[token]">) {
  const { token } = await params;
  return (
    <div className="flex min-h-dvh flex-col bg-pale">
      <header className="border-b border-line bg-paper px-5 py-3"><Logo /></header>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-5 py-10">
        <h1 className="type-heading text-2xl text-ink">{isLive ? "Are you checking this alert?" : "Person on the side walkway"}</h1>
        <p className="mt-2 text-muted">{isLive ? "Press the button and the others know somebody is on it. The phone calls stop." : "One person in “Walkway after dark” at 1:54 pm. Risk 70 of 100."}</p>
        <AckButton token={token} />
      </main>
    </div>
  );
}
