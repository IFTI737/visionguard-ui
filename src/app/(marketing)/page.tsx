import { Logo } from "@/components/shell/Logo";
import { LinkButton } from "@/components/ui/Button";

/** Temporary home. Step 4 replaces this with the marketing page and the 3D hero. */
export default function Home() {
  return (
    <main className="mx-auto flex min-h-dvh max-w-3xl flex-col justify-center gap-6 px-6">
      <Logo />
      <h1 className="type-display text-5xl text-ink">Your cameras, watched.</h1>
      <div className="flex gap-2"><LinkButton href="/login">Log in</LinkButton><LinkButton href="/register" variant="secondary">Create account</LinkButton></div>
    </main>
  );
}
