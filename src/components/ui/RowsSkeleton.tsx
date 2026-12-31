export const RowsSkeleton = ({ count = 8 }: { count?: number }) => (
  <div role="status" className="grid gap-x-10 gap-y-5 xl:grid-cols-2">
    <span className="sr-only">Chargement des programmes</span>
    {Array.from({ length: count }, (_, row) => (
      <div key={row} className="flex items-center gap-5">
        <div className="skeleton h-24 w-32 shrink-0 rounded-xl sm:h-28 sm:w-48" />
        <div className="flex-1 space-y-3">
          <div className="skeleton h-4 w-1/3 rounded" />
          <div className="skeleton h-5 w-3/4 rounded" />
        </div>
      </div>
    ))}
  </div>
)
