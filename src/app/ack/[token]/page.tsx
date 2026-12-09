import type { Metadata } from "next";
import { Logo } from "@/components/shell/Logo";
import { AckButton } from "@/components/site/AckButton";

export const metadata: Metadata = { title: "Acknowledge alert", robots: { index: false } };

export async function generateStaticParams() {
  return [{ token: "demo-al-551" }];
}

export default async function AckPage({ params }: PageProps<"/ack/[token]">) {
  const { token } = await params;
  const valid = token.startsWith("demo-");
  return (
    <div className="flex min-h-dvh flex-col bg-pale">
      <header className="border-b border-line bg-paper px-5 py-3"><Logo /></header>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-5 py-10">
        {valid ? (
          <>
            <p className="text-sm text-danger">High · Rahim&rsquo;s House, Uttara</p>
            <h1 className="type-heading mt-1 text-2xl text-ink">Person on the side walkway</h1>
            <p className="mt-2 text-muted">1 person in &ldquo;Walkway after dark&rdquo; at 1:54 pm. Risk 70.</p>
            <AckButton />
          </>
        ) : (
          <>
            <h1 className="type-heading text-2xl text-ink">This link no longer works</h1>
            <p className="mt-2 text-muted">The alert was already handled, or the link expired. Open the app to see what happened.</p>
          </>
        )}
      </main>
    </div>
  );
}
