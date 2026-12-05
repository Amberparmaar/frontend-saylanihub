import React from 'react';

export default function SaylaniLogo({ size = 34, showWordmark = true, compact = false }) {
  return (
    <div className="inline-flex items-center gap-2.5 select-none shrink-0">
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="40" height="40" rx="10" fill="#0057A8" />
        <path
          d="M11 24.5C11 18.701 15.701 14 21.5 14H29V18.5H21.5C18.1863 18.5 15.5 21.1863 15.5 24.5V29H11V24.5Z"
          fill="#FFFFFF"
        />
        <path
          d="M20 26C20 22.6863 22.6863 20 26 20H29V23.5C29 26.5376 26.5376 29 23.5 29H20V26Z"
          fill="#66B032"
        />
        <circle cx="13.25" cy="13.25" r="2.25" fill="#66B032" />
      </svg>

      {showWordmark && (
        <span className="font-display font-bold tracking-tight text-slate-900 whitespace-nowrap leading-none">
          {compact ? (
            <span className="text-[17px]">
              Saylani <span className="text-[#0057a8]">Hub</span>
            </span>
          ) : (
            <span className="text-[17px]">
              Saylani <span className="text-[#66b032]">MassIT</span>{' '}
              <span className="text-[#0057a8]">Hub</span>
            </span>
          )}
        </span>
      )}
    </div>
  );
}
