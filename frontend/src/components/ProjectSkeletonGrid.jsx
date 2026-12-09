/** Placeholder card grid shown while project data is loading to avoid layout shift. */
export default function ProjectSkeletonGrid({ count = 3 }) {
  return (
    <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" role="status" aria-label="Loading projects">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="overflow-hidden rounded-sm border border-line bg-white animate-pulse">
          <div className="aspect-[4/3] bg-concrete-dark" />
          <div className="space-y-3 p-5">
            <div className="h-3.5 w-28 rounded bg-concrete-dark" />
            <div className="h-6 w-3/4 rounded bg-concrete-dark" />
            <div className="h-3.5 w-1/2 rounded bg-concrete-dark" />
          </div>
        </div>
      ))}
    </div>
  );
}
