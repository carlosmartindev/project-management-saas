export function SkeletonCard() {
  return (
    <div className="animate-pulse rounded-xl border border-slate-200 bg-white p-5">
      <div className="h-4 w-2/3 rounded bg-slate-200" />
      <div className="mt-3 h-3 w-full rounded bg-slate-100" />
      <div className="mt-2 h-3 w-5/6 rounded bg-slate-100" />
      <div className="mt-4 h-2 w-full rounded-full bg-slate-100" />
    </div>
  );
}

export function SkeletonRow() {
  return (
    <div className="flex animate-pulse items-center justify-between px-5 py-4">
      <div className="h-3 w-1/3 rounded bg-slate-200" />
      <div className="h-5 w-16 rounded-full bg-slate-100" />
    </div>
  );
}
