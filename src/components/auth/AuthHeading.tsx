export function AuthHeading({ title, body }: { title: string; body?: React.ReactNode }) {
  return (
    <div className="mb-7">
      <h1 className="type-display text-[2rem] leading-tight text-ink">{title}</h1>
      {body && <p className="mt-2 text-[0.9375rem] text-muted">{body}</p>}
    </div>
  );
}
