import { Skeleton } from "@/components/ui/Skeleton";

export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="mx-auto flex min-h-dvh max-w-md flex-col justify-center gap-4 px-5">
      <Skeleton className="h-8 w-3/4" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="mt-4 h-12 w-full" />
    </div>
  );
}
