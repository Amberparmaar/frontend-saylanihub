import React from 'react';

export default function StatCard({ label, value, caption, icon: Icon, accent = 'blue' }) {
  const iconStyle =
    accent === 'green'
      ? 'bg-[#66b032]/10 text-[#4e8a24] border-[#66b032]/20'
      : accent === 'amber'
      ? 'bg-amber-50 text-amber-700 border-amber-200/80'
      : 'bg-[#0057a8]/10 text-[#0057a8] border-[#0057a8]/20';

  return (
    <div
      data-gsap="stagger"
      className="bg-white border border-slate-200/80 rounded-xl p-5 flex flex-col justify-between gap-4 transition-colors hover:border-slate-300"
    >
      <div className="flex items-start justify-between gap-3">
        <span className="text-sm font-medium text-slate-600">{label}</span>
        {Icon && (
          <div className={`w-9 h-9 rounded-lg border flex items-center justify-center shrink-0 ${iconStyle}`}>
            <Icon className="w-4 h-4" aria-hidden="true" />
          </div>
        )}
      </div>
      <div>
        <div className="text-3xl font-bold tracking-tight text-slate-900 font-mono tabular-nums">
          {value}
        </div>
        {caption && <p className="text-xs text-slate-500 mt-1">{caption}</p>}
      </div>
    </div>
  );
}
