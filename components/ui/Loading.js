import Character from "@/components/brand/Character";

/** Holds the page's shape while it loads, with the buddy hopping. */
export default function Loading() {
  return (
    <main id="main" className="shell pb-24 pt-8 lg:pt-12" aria-busy="true">
      <p role="status" className="sr-only">
        Loading
      </p>
      <div className="flex items-end gap-4 pb-10">
        <span className="h-14 w-64 animate-pulse rounded-tile bg-line lg:h-16 lg:w-96" />
        <Character className="wave h-12" />
      </div>
      <div className="flex flex-col gap-4">
        {[0, 1, 2].map((i) => (
          <span key={i} className="h-36 animate-pulse rounded-card bg-fill" style={{ animationDelay: `${i * 0.15}s` }} />
        ))}
      </div>
    </main>
  );
}
