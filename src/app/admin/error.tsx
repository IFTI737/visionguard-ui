"use client";

import { LoadError } from "@/components/ui/States";

export default function PageError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return <LoadError error={error} retry={retry} home="/admin/tickets" />;
}
