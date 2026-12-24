import { Skeleton } from "@/components/ui/skeleton";

export function SchoolCardSkeleton() {
  return (
    <div className="surface-card flex h-full flex-col gap-4 p-5" aria-hidden="true">
      <div className="flex items-start justify-between gap-3">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="size-9 rounded-xl" />
      </div>
      <Skeleton className="h-4 w-28" />
      <div className="flex flex-wrap gap-2">
        <Skeleton className="h-6 w-20 rounded-full" />
        <Skeleton className="h-6 w-24 rounded-full" />
        <Skeleton className="h-6 w-16 rounded-full" />
      </div>
      <Skeleton className="h-2 w-full rounded-full" />
      <div className="mt-auto flex gap-2">
        <Skeleton className="h-10 flex-1 rounded-xl" />
        <Skeleton className="h-10 w-24 rounded-xl" />
      </div>
    </div>
  );
}

export function SchoolCardSkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div
      className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3"
      role="status"
      aria-label="Loading schools"
    >
      {Array.from({ length: count }).map((_, i) => (
        <SchoolCardSkeleton key={i} />
      ))}
      <span className="sr-only">Loading schools…</span>
    </div>
  );
}
