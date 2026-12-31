export const PageSkeleton = () => (
  <div role="status" className="page-gutter py-6">
    <span className="sr-only">Chargement de la grille</span>
    <div className="skeleton h-[min(62vh,36rem)] rounded-3xl" />
    <div className="skeleton mt-14 h-9 w-72 max-w-full rounded-lg" />
    <div className="mt-8 flex gap-5 overflow-hidden">
      {[0, 1, 2, 3, 4].map((item) => (
        <div key={item} className="skeleton aspect-video w-72 shrink-0 rounded-2xl" />
      ))}
    </div>
  </div>
)
