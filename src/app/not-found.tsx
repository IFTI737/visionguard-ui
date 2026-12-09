import { Logo } from "@/components/shell/Logo";
import { LinkButton } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col bg-pale">
      <header className="border-b border-line bg-paper px-5 py-3"><Logo /></header>
      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-5">
        <p className="font-mono text-sm text-muted">404 · NO SIGNAL</p>
        <h1 className="type-display mt-2 text-4xl text-ink">Nothing on this camera</h1>
        <p className="mt-3 text-muted">The page you opened doesn&rsquo;t exist, or it was removed.</p>
        <div className="mt-6 flex gap-2"><LinkButton href="/sites">Go to my sites</LinkButton><LinkButton href="/" variant="ghost">Home</LinkButton></div>
      </main>
    </div>
  );
}
