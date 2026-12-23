import { Skeleton } from "@/components/skeleton";

export default function PropertyLoading() {
  return (
    <div aria-busy="true" className="min-h-dvh bg-paper text-ink">
      <header className="border-b border-sand/80 bg-paper">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-2">
            <Skeleton className="h-7 w-7 rounded-full" />
            <Skeleton className="h-4 w-32 rounded-md" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="h-11 w-24 rounded-xl" />
            <Skeleton className="h-11 w-11 rounded-xl" />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl pb-28 sm:px-6 sm:pt-7">
        <div className="lg:grid lg:grid-cols-12 lg:items-start lg:gap-10">
          <div className="lg:col-span-8">
            <Skeleton className="aspect-[4/3] w-full rounded-none sm:aspect-[16/10] sm:rounded-3xl" />

            <div className="px-4 pt-6 sm:px-0 sm:pt-8">
              <div className="flex gap-2">
                <Skeleton className="h-6 w-20 rounded-full" />
                <Skeleton className="h-6 w-28 rounded-full" />
                <Skeleton className="h-6 w-24 rounded-full" />
              </div>

              <Skeleton className="mt-4 h-11 w-56 rounded-xl" />
              <Skeleton className="mt-2.5 h-5 w-32 rounded-md" />

              <div className="mt-6 grid grid-cols-3 gap-3 rounded-2xl border border-sand bg-surface p-4">
                <Skeleton className="h-16 rounded-xl" />
                <Skeleton className="h-16 rounded-xl" />
                <Skeleton className="h-16 rounded-xl" />
              </div>

              <div className="mt-8 space-y-3 border-t border-sand pt-7">
                <Skeleton className="h-3.5 w-36 rounded-md" />
                <Skeleton className="h-8 w-5/6 rounded-lg" />
                <Skeleton className="h-4 w-full rounded-md" />
                <Skeleton className="h-4 w-11/12 rounded-md" />
                <Skeleton className="h-4 w-3/4 rounded-md" />
              </div>
            </div>
          </div>

          <div className="hidden lg:col-span-4 lg:block">
            <div className="rounded-3xl border border-sand bg-surface p-6">
              <Skeleton className="h-4 w-28 rounded-md" />
              <Skeleton className="mt-3 h-9 w-44 rounded-lg" />
              <Skeleton className="mt-2 h-4 w-24 rounded-md" />
              <div className="my-5 flex items-center gap-3 border-y border-sand py-4">
                <Skeleton className="h-12 w-12 rounded-full" />
                <div className="space-y-2">
                  <Skeleton className="h-4 w-32 rounded-md" />
                  <Skeleton className="h-3 w-24 rounded-md" />
                </div>
              </div>
              <Skeleton className="h-12 w-full rounded-xl" />
              <Skeleton className="mt-2.5 h-11 w-full rounded-xl" />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
