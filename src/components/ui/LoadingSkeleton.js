"use client";

export function TableSkeleton({ rows = 5, columns = 6 }) {
  return (
    <div className="w-full overflow-hidden">
      <div className="divide-y divide-slate-100">
        {Array.from({ length: rows }).map((_, rIdx) => (
          <div
            key={rIdx}
            className="flex items-center gap-4 px-4 py-3.5 animate-pulse"
          >
            {Array.from({ length: columns }).map((__, cIdx) => (
              <div
                key={cIdx}
                className={`h-3.5 rounded-md bg-slate-200/80 ${
                  cIdx === 0 ? "w-10" : "flex-1"
                }`}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function CardSkeleton({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="bg-white rounded-2xl border border-slate-200/80 p-5 animate-pulse space-y-3"
        >
          <div className="flex justify-between items-center">
            <div className="h-3 w-24 bg-slate-200 rounded" />
            <div className="h-8 w-8 bg-slate-100 rounded-xl" />
          </div>
          <div className="h-7 w-16 bg-slate-200 rounded" />
          <div className="h-2.5 w-20 bg-slate-100 rounded" />
        </div>
      ))}
    </div>
  );
}
