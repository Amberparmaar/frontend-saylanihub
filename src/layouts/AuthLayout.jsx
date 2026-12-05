import React from 'react';
import SaylaniLogo from '../assets/SaylaniLogo.jsx';

export default function AuthLayout({ title, subtitle, children }) {
  return (
    <div className="min-h-screen bg-[#F6F8FB] flex flex-col lg:flex-row">
      {/* Left Brand / Context Panel */}
      <div className="lg:w-[44%] bg-white border-b lg:border-b-0 lg:border-r border-slate-200/80 p-8 sm:p-12 flex flex-col justify-between">
        <div>
          <SaylaniLogo size={38} />
          <div className="mt-10 max-w-md">
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-900 text-balance leading-tight">
              One campus portal for students, staff, and volunteers.
            </h1>
            <p className="mt-4 text-slate-600 text-base leading-relaxed">
              Report lost or found belongings with automatic keyword matching, track campus facility complaints from submission to resolution, and coordinate event volunteers in real time.
            </p>
          </div>
        </div>

        <div className="mt-10 pt-8 border-t border-slate-200/80 grid grid-cols-3 gap-4 max-w-md">
          <div>
            <div className="text-sm font-semibold text-[#0057a8]">Lost & Found</div>
            <p className="text-xs text-slate-500 mt-1">Smart keyword alerts</p>
          </div>
          <div>
            <div className="text-sm font-semibold text-[#66b032]">Complaints</div>
            <p className="text-xs text-slate-500 mt-1">Live status tracking</p>
          </div>
          <div>
            <div className="text-sm font-semibold text-slate-900">Campus Chat</div>
            <p className="text-xs text-slate-500 mt-1">Direct staff threads</p>
          </div>
        </div>
      </div>

      {/* Right Auth Form Column */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-12">
        <div className="w-full max-w-md bg-white border border-slate-200/80 rounded-2xl p-7 sm:p-9">
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{title}</h2>
            {subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
