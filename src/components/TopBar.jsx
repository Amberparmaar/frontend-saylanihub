import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bell, Menu, CheckCheck } from 'lucide-react';
import { useSocket } from '../context/SocketContext.jsx';

export default function TopBar({ title, onMenuClick }) {
  const { notifications, unreadCount, markNotificationRead, markAllNotificationsRead } = useSocket();
  const [open, setOpen] = useState(false);
  const popoverRef = useRef(null);

  useEffect(() => {
    const handleOutside = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const recentNotifs = notifications.slice(0, 5);

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-sm border-b border-slate-200/80 px-4 sm:px-8 flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-50"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="hidden sm:inline text-slate-400 whitespace-nowrap">Saylani Hub</span>
          <span className="hidden sm:inline text-slate-300">/</span>
          <h1 className="font-display font-semibold text-slate-900 truncate text-base sm:text-lg">
            {title}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0" ref={popoverRef}>
        <div className="relative">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="relative inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-slate-200/90 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            aria-label="Toggle notifications"
          >
            <Bell className="w-4 h-4 text-slate-600" aria-hidden="true" />
            <span className="hidden sm:inline">Alerts</span>
            {unreadCount > 0 && (
              <span className="font-mono tabular-nums text-xs font-semibold text-[#0057a8]">
                {unreadCount}
              </span>
            )}
          </button>

          {open && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-slate-200 rounded-xl shadow-xl shadow-slate-900/10 overflow-hidden z-50">
              <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                <span className="text-sm font-semibold text-slate-900">Notifications</span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#0057a8] hover:underline cursor-pointer"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-80 overflow-y-auto divide-y divide-slate-100">
                {recentNotifs.length === 0 ? (
                  <div className="p-6 text-center text-sm text-slate-500">
                    No notifications yet. Status updates and keyword matches will appear here.
                  </div>
                ) : (
                  recentNotifs.map((n) => (
                    <button
                      key={n._id}
                      type="button"
                      onClick={() => {
                        if (!n.isRead) markNotificationRead(n._id);
                      }}
                      className={`w-full text-left px-4 py-3 hover:bg-slate-50 transition-colors cursor-pointer ${
                        !n.isRead ? 'bg-blue-50/40' : 'bg-white'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="text-sm font-medium text-slate-900">{n.title}</span>
                        {!n.isRead && (
                          <span className="text-[11px] font-medium text-[#0057a8] shrink-0">New</span>
                        )}
                      </div>
                      <p className="text-xs text-slate-600 mt-1 line-clamp-2">{n.message}</p>
                    </button>
                  ))
                )}
              </div>

              <div className="px-4 py-2.5 bg-slate-50 border-t border-slate-100 text-center">
                <Link
                  to="/notifications"
                  onClick={() => setOpen(false)}
                  className="text-xs font-medium text-[#0057a8] hover:underline"
                >
                  View all notifications
                </Link>
              </div>
            </div>
          )}
        </div>

        <Link
          to="/chat"
          className="px-3.5 py-2 rounded-lg bg-[#66b032] text-white text-sm font-medium hover:bg-[#579929] transition-colors whitespace-nowrap shrink-0"
        >
          Live Support
        </Link>
      </div>
    </header>
  );
}
