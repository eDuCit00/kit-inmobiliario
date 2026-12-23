import { Skeleton } from "@/components/skeleton";

export default function CatalogLoading() {
  return (
    <div aria-busy="true" className="flex min-h-dvh flex-col bg-paper text-ink">
      <header className="border-b border-sand bg-surface">
        <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
          <div className="flex flex-col items-center gap-4 sm:flex-row sm:justify-between">
            <div className="flex flex-col items-center gap-4 sm:flex-row">
              <Skeleton className="h-20 w-20 rounded-full" />
              <div className="flex flex-col items-center space-y-2 sm:items-start">
                <Skeleton className="h-3.5 w-32 rounded-md" />
                <Skeleton className="h-8 w-52 rounded-lg" />
                <Skeleton className="h-4 w-44 rounded-md" />
              </div>
            </div>
            <div className="flex w-full flex-col gap-2.5 sm:w-auto sm:flex-row">
              <Skeleton className="h-11 w-full rounded-xl sm:w-48" />
              <Skeleton className="h-11 w-full rounded-xl sm:w-36" />
            </div>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <div className="flex gap-2">
          <Skeleton className="h-11 w-24 rounded-full" />
          <Skeleton className="h-11 w-24 rounded-full" />
          <Skeleton className="h-11 w-28 rounded-full" />
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((item) => (
            <div key={item} className="overflow-hidden rounded-2xl border border-sand bg-surface">
              <Skeleton className="aspect-[4/3] w-full rounded-none" />
              <div className="space-y-3 p-5">
                <Skeleton className="h-7 w-36 rounded-md" />
                <Skeleton className="h-4 w-44 rounded-md" />
                <Skeleton className="h-4 w-full rounded-md" />
                <Skeleton className="h-5 w-4/5 rounded-md" />
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
