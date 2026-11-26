import Nav from "@/components/Nav";
import { Skeleton } from "@/components/Skeleton";

export default function Loading() {
  return (
    <main className="bg-paper">
      <Nav />

      {/* Hero skeleton */}
      <header className="bg-ink px-6 pb-16 pt-24 sm:pt-28">
        <div className="mx-auto max-w-6xl">
          <Skeleton dark className="h-3 w-44" />
          <Skeleton dark className="mt-5 h-20 w-72 sm:h-28 sm:w-[28rem]" />
          <Skeleton dark className="mt-5 h-4 w-64" />
          <div className="mt-8 flex gap-3">
            <Skeleton dark className="h-12 w-40" />
            <Skeleton dark className="h-12 w-32" />
          </div>
        </div>
      </header>

      {/* Reviews skeleton */}
      <section className="bg-paper px-6 py-20">
        <div className="mx-auto max-w-6xl">
          <Skeleton className="h-12 w-40" />
          <Skeleton className="mt-4 h-10 w-80" />
        </div>
      </section>

      {/* Menu skeleton */}
      <section className="bg-paper px-6 py-20">
        <div className="mx-auto max-w-6xl">
          <Skeleton className="h-10 w-72" />
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-2xl border border-ink/10 p-6">
                <div className="mb-4 flex items-baseline justify-between">
                  <Skeleton className="h-7 w-32" />
                  <Skeleton className="h-3 w-6" />
                </div>
                <div className="space-y-2.5">
                  {Array.from({ length: 4 }).map((_, j) => (
                    <Skeleton key={j} className="h-4 w-full" />
                  ))}
                </div>
                <Skeleton className="mt-5 h-11 w-28 rounded-full" />
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}
