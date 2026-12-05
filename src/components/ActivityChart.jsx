import React from 'react';

export default function ActivityChart({ data = [] }) {
  const maxVal = Math.max(
    4,
    ...data.map((d) => (d.lostFound || 0) + (d.complaints || 0) + (d.volunteers || 0))
  );

  return (
    <div className="bg-white border border-slate-200/80 rounded-xl p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
        <div>
          <h3 className="text-base font-semibold text-slate-900">7-Day Campus Activity</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Daily submissions across Lost & Found, Complaints, and Volunteers
          </p>
        </div>
        <div className="flex items-center gap-4 text-xs text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#0057a8]" />
            Lost & Found
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-[#66b032]" />
            Complaints
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-slate-400" />
            Volunteers
          </span>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-3 items-end h-44 pt-4 border-b border-slate-100 pb-3">
        {data.map((day) => {
          const lfH = Math.round(((day.lostFound || 0) / maxVal) * 100);
          const compH = Math.round(((day.complaints || 0) / maxVal) * 100);
          const volH = Math.round(((day.volunteers || 0) / maxVal) * 100);
          const total = (day.lostFound || 0) + (day.complaints || 0) + (day.volunteers || 0);

          return (
            <div key={day.key} className="flex flex-col items-center justify-end h-full gap-1.5 group">
              <span className="text-[11px] font-mono tabular-nums text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity">
                {total}
              </span>
              <div className="w-full max-w-[34px] flex flex-col-reverse gap-0.5 h-full justify-start">
                {day.lostFound > 0 && (
                  <div
                    style={{ height: `${Math.max(10, lfH)}%` }}
                    className="w-full bg-[#0057a8] rounded-sm transition-all"
                    title={`${day.label}: ${day.lostFound} Lost & Found`}
                  />
                )}
                {day.complaints > 0 && (
                  <div
                    style={{ height: `${Math.max(10, compH)}%` }}
                    className="w-full bg-[#66b032] rounded-sm transition-all"
                    title={`${day.label}: ${day.complaints} Complaints`}
                  />
                )}
                {day.volunteers > 0 && (
                  <div
                    style={{ height: `${Math.max(10, volH)}%` }}
                    className="w-full bg-slate-400 rounded-sm transition-all"
                    title={`${day.label}: ${day.volunteers} Volunteers`}
                  />
                )}
                {total === 0 && (
                  <div className="w-full h-1.5 bg-slate-100 rounded-sm" />
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-7 gap-3 pt-2.5 text-center">
        {data.map((day) => (
          <span key={day.key} className="text-xs font-medium text-slate-500">
            {day.label}
          </span>
        ))}
      </div>
    </div>
  );
}
