import React from 'react';

export default function TableSkeleton({ rows = 5 }) {
  return (
    <div className="bg-white border border-slate-200/80 rounded-xl overflow-hidden">
      <div className="divide-y divide-slate-100">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="px-5 py-4 flex items-center justify-between gap-4 animate-pulse">
            <div className="flex items-center gap-3 flex-1">
              <div className="w-9 h-9 rounded-lg bg-slate-100 shrink-0" />
              <div className="space-y-2 flex-1 max-w-sm">
                <div className="h-3.5 bg-slate-100 rounded w-3/4" />
                <div className="h-3 bg-slate-100 rounded w-1/2" />
              </div>
            </div>
            <div className="h-6 w-20 bg-slate-100 rounded-md" />
          </div>
        ))}
      </div>
    </div>
  );
}
