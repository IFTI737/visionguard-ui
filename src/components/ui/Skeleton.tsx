/** Grey shapes in the place of the page that is loading, so nothing jumps when it arrives. */
export function Skeleton({ className = "" }: { className?: string }) {
  return <span aria-hidden className={`skeleton block rounded-ctl ${className}`} />;
}

export function PageSkeleton() {
  return (
    <div role="status" aria-label="Loading">
      <Skeleton className="h-8 w-56" />
      <Skeleton className="mt-3 h-4 w-80 max-w-full" />
      <div className="mt-8 overflow-hidden rounded-panel border border-line bg-paper">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center gap-4 border-b border-line px-5 py-4 last:border-0">
            <Skeleton className="h-9 w-16" />
            <span className="flex-1"><Skeleton className="h-4 w-1/2" /><Skeleton className="mt-2 h-3 w-1/4" /></span>
            <Skeleton className="hidden h-4 w-20 sm:block" />
            <Skeleton className="hidden h-4 w-16 sm:block" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** The frame of the app while the site itself is loading. */
export function AppSkeleton() {
  return (
    <div className="vg-app min-h-dvh bg-pale">
      <div className="fixed inset-y-0 left-0 hidden w-16 flex-col gap-3 p-4 md:flex lg:w-60">
        <Skeleton className="h-7 w-full max-w-32" />
        {[0, 1, 2, 3, 4, 5, 6].map((i) => <Skeleton key={i} className={`h-5 ${i ? "" : "mt-6"}`} />)}
      </div>
      <div className="px-4 pt-20 sm:px-6 md:pl-24 lg:pr-8 lg:pl-68"><PageSkeleton /></div>
    </div>
  );
}
