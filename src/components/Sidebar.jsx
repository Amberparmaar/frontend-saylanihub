import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Search,
  MessageSquareWarning,
  Users,
  MessagesSquare,
  Bell,
  LogOut,
  X,
  Wifi,
  WifiOff,
} from 'lucide-react';
import SaylaniLogo from '../assets/SaylaniLogo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useSocket } from '../context/SocketContext.jsx';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/lost-found', label: 'Lost & Found', icon: Search },
  { to: '/complaints', label: 'Complaints', icon: MessageSquareWarning },
  { to: '/volunteers', label: 'Volunteers', icon: Users },
  { to: '/chat', label: 'Campus Chat', icon: MessagesSquare },
  { to: '/notifications', label: 'Notifications', icon: Bell },
];

export default function Sidebar({ mobileOpen, onClose }) {
  const { user, logout } = useAuth();
  const { unreadCount, isConnected } = useSocket();

  const roleLabel =
    user?.role === 'admin'
      ? 'Campus Admin'
      : user?.role === 'staff'
      ? 'Campus Staff'
      : 'Student';

  return (
    <>
      {/* Mobile backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-900/30 backdrop-blur-[1px] lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-white border-r border-slate-200/80 flex flex-col justify-between transition-transform duration-200 ease-out ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          <div className="h-16 px-5 border-b border-slate-200/80 flex items-center justify-between">
            <SaylaniLogo size={32} compact />
            <button
              type="button"
              onClick={onClose}
              className="lg:hidden p-1.5 rounded-lg text-slate-500 hover:bg-slate-100"
              aria-label="Close navigation menu"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="p-3.5 space-y-1" aria-label="Primary Navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onClose}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-[#0057a8]/10 text-[#0057a8]'
                        : 'text-slate-600 hover:bg-slate-100/80 hover:text-slate-900'
                    }`
                  }
                >
                  <span className="inline-flex items-center gap-3">
                    <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{item.label}</span>
                  </span>
                  {item.to === '/notifications' && unreadCount > 0 && (
                    <span className="font-mono tabular-nums text-xs font-semibold text-[#0057a8]">
                      {unreadCount}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-200/80 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500 px-1">
            <span className="inline-flex items-center gap-1.5">
              {isConnected ? (
                <>
                  <Wifi className="w-3.5 h-3.5 text-[#66b032]" aria-hidden="true" />
                  <span className="text-slate-700 font-medium">Live sync active</span>
                </>
              ) : (
                <>
                  <WifiOff className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                  <span>Connecting</span>
                </>
              )}
            </span>
          </div>

          <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[#F6F8FB] border border-slate-200/80">
            <div className="w-9 h-9 rounded-lg bg-[#0057a8] text-white font-display font-bold text-sm flex items-center justify-center shrink-0">
              {(user?.name || 'U').slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold text-slate-900 truncate">{user?.name}</div>
              <div className="text-xs text-slate-500 truncate">{roleLabel}</div>
            </div>
          </div>

          <button
            type="button"
            onClick={logout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg border border-slate-200 text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Sign out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
