/** Layout-shaped placeholder for a listing page while its content streams in. */
export function ListingSkeleton() {
  return (
    <div aria-busy="true">
      <p className="sr-only" role="status">
        Loading property
      </p>
      <div className="container-page pt-[calc(var(--header-h)+1.25rem)] sm:pt-[calc(var(--header-h)+1.75rem)]">
        <div className="mb-5 h-3 w-56 rounded-full bg-sand" />
        <div className="-mx-[clamp(1.25rem,4.5vw,5rem)] aspect-[4/3] bg-sand motion-safe:animate-pulse md:mx-0 md:grid md:aspect-auto md:h-[clamp(26rem,64vh,42rem)] md:grid-cols-4 md:grid-rows-2 md:gap-2 md:bg-transparent">
          <div className="hidden rounded-[2px] bg-sand md:col-span-2 md:row-span-2 md:block" />
          <div className="hidden rounded-[2px] bg-sand md:block" />
          <div className="hidden rounded-[2px] bg-sand md:block" />
          <div className="hidden rounded-[2px] bg-sand md:block" />
          <div className="hidden rounded-[2px] bg-sand md:block" />
        </div>
      </div>
      <div className="container-page grid gap-14 pt-10 pb-28 sm:pt-12 lg:grid-cols-12 lg:gap-16 lg:pt-16">
        <div className="lg:col-span-8">
          <div className="h-2.5 w-40 rounded-full bg-sand" />
          <div className="mt-6 h-12 w-4/5 rounded-[4px] bg-sand" />
          <div className="mt-5 h-4 w-1/2 rounded-full bg-sand" />
          <div className="mt-12 h-28 border-y border-line" />
        </div>
        <div className="hidden lg:col-span-4 lg:block">
          <div className="h-80 rounded-[4px] border border-line bg-paper" />
        </div>
      </div>
    </div>
  );
}
