import { Skeleton } from "@/components/skeleton";

export default function DashboardLoading() {
  return (
    <div aria-busy="true" className="min-h-dvh bg-paper text-ink">
      <header className="border-b border-sand bg-surface">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Skeleton className="h-10 w-10 rounded-xl" />
            <div className="space-y-2">
              <Skeleton className="h-3 w-24 rounded-md" />
              <Skeleton className="h-5 w-40 rounded-md" />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-10 w-10 rounded-full" />
            <Skeleton className="h-11 w-11 rounded-xl" />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8">
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="rounded-2xl border border-sand bg-surface p-5 lg:col-span-7">
            <Skeleton className="h-3.5 w-32 rounded-md" />
            <Skeleton className="mt-2.5 h-6 w-64 rounded-md" />
            <Skeleton className="mt-4 h-2 w-full rounded-full" />
            <Skeleton className="mt-4 h-11 w-40 rounded-xl" />
          </div>
          <div className="rounded-2xl border border-sand bg-surface p-5 lg:col-span-5">
            <Skeleton className="h-3.5 w-36 rounded-md" />
            <Skeleton className="mt-2.5 h-4 w-56 rounded-md" />
            <div className="mt-5 flex gap-2">
              <Skeleton className="h-11 flex-1 rounded-xl" />
              <Skeleton className="h-11 w-24 rounded-xl" />
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex gap-2">
            <Skeleton className="h-11 w-24 rounded-full" />
            <Skeleton className="h-11 w-24 rounded-full" />
            <Skeleton className="h-11 w-28 rounded-full" />
          </div>
          <Skeleton className="h-11 w-40 rounded-xl" />
        </div>

        <div className="mt-5 flex flex-col gap-4">
          {[0, 1].map((item) => (
            <div key={item} className="rounded-2xl border border-sand bg-surface p-4 sm:p-5">
              <div className="flex flex-col gap-4 sm:flex-row">
                <Skeleton className="aspect-[4/3] w-full shrink-0 rounded-xl sm:w-44" />
                <div className="flex-1 space-y-3">
                  <div className="flex gap-2">
                    <Skeleton className="h-6 w-16 rounded-full" />
                    <Skeleton className="h-6 w-20 rounded-full" />
                  </div>
                  <Skeleton className="h-7 w-44 rounded-md" />
                  <Skeleton className="h-5 w-3/4 rounded-md" />
                  <div className="flex gap-2 pt-3">
                    <Skeleton className="h-11 w-32 rounded-xl" />
                    <Skeleton className="h-11 w-28 rounded-xl" />
                    <Skeleton className="h-11 w-24 rounded-xl" />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
