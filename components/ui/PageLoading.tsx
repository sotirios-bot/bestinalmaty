/** Shell shown while a page for a not-yet-cached URL renders (App Shell with Cache Components). */
export function PageLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6" aria-busy="true">
      <div className="h-6 w-48 animate-pulse rounded-full bg-grey" />
      <div className="mt-6 h-14 w-3/4 animate-pulse rounded-2xl bg-grey" />
      <div className="mt-10 grid gap-4">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-28 animate-pulse rounded-[var(--radius-card)] bg-grey" />
        ))}
      </div>
    </div>
  );
}
