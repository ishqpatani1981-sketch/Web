/** Placeholder while the search results stream in (direct visits and client navigations). */
export function SearchSkeleton() {
  return (
    <div aria-busy="true">
      <p className="sr-only" role="status">
        Loading properties
      </p>
      <div className="container-page pt-[calc(var(--header-h)+2.5rem)] pb-8 sm:pt-[calc(var(--header-h)+3.25rem)] lg:pb-12">
        <div className="h-3 w-36 rounded-full bg-sand" />
        <div className="mt-10 h-[clamp(2.35rem,4.6vw,4.75rem)] w-[min(100%,46rem)] rounded-[4px] bg-sand motion-safe:animate-pulse" />
      </div>
      <div className="container-page">
        <div className="h-44 rounded-[4px] border border-line bg-paper lg:h-[11.5rem]" />
      </div>
      <div className="container-page grid gap-x-8 gap-y-14 pt-28 pb-24 sm:grid-cols-2 xl:grid-cols-3 xl:gap-x-10">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i}>
            <div className="aspect-[4/3] rounded-[2px] bg-sand motion-safe:animate-pulse" />
            <div className="mt-6 h-2.5 w-1/3 rounded-full bg-sand" />
            <div className="mt-4 h-6 w-2/5 rounded-full bg-sand" />
            <div className="mt-4 h-3 w-3/4 rounded-full bg-sand" />
          </div>
        ))}
      </div>
    </div>
  );
}
