export function AuthHeading({ title, body }: { title: string; body?: React.ReactNode }) {
  return (
    <div className="mb-9">
      <h1 className="type-display text-[clamp(2.4rem,5vw,3.25rem)] leading-[1] text-ink">{title}</h1>
      {body && <p className="mt-4 text-base text-ink-2">{body}</p>}
    </div>
  );
}
