import React, { useEffect, useRef } from 'react';
import { Bell, CheckCheck, Check } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { useSocket } from '../context/SocketContext.jsx';
import { animatePageEntrance } from '../animations/gsapHelpers.js';

const TYPE_LABEL = {
  lost_found: 'Lost & Found',
  complaint: 'Complaint',
  volunteer: 'Volunteer',
  chat: 'Chat',
  system: 'System',
};

export default function NotificationsPage() {
  const { notifications, unreadCount, markNotificationRead, markAllNotificationsRead } = useSocket();
  const rootRef = useRef(null);

  useEffect(() => animatePageEntrance(rootRef.current), []);

  return (
    <DashboardLayout title="Notifications">
      <div ref={rootRef} className="space-y-6">
        <section
          data-gsap="hero"
          className="bg-white border border-slate-200/80 rounded-xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div>
            <h2 className="text-lg font-semibold text-slate-900">Activity & Status Alerts</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Real-time notifications saved across your campus sessions ({unreadCount} unread)
            </p>
          </div>
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={markAllNotificationsRead}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-slate-200 bg-white text-sm font-medium text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <CheckCheck className="w-4 h-4 text-[#66b032]" />
              <span>Mark all as read</span>
            </button>
          )}
        </section>

        {notifications.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="You are all caught up"
            description="When a complaint status changes, a Lost & Found keyword match appears, or a staff member messages you, alerts appear here instantly."
          />
        ) : (
          <div
            data-gsap="stagger"
            className="bg-white border border-slate-200/80 rounded-xl divide-y divide-slate-100 overflow-hidden"
          >
            {notifications.map((n) => (
              <div
                key={n._id}
                className={`p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                  n.isRead ? 'bg-white' : 'bg-blue-50/35'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1">
                    <span className="font-medium text-[#0057a8]">
                      {TYPE_LABEL[n.type] || 'Update'}
                    </span>
                    <span>·</span>
                    <span className="font-mono tabular-nums">
                      {new Date(n.createdAt).toLocaleString()}
                    </span>
                    {!n.isRead && (
                      <>
                        <span>·</span>
                        <span className="font-semibold text-[#66b032]">Unread</span>
                      </>
                    )}
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900">{n.title}</h3>
                  <p className="text-sm text-slate-600 mt-1">{n.message}</p>
                </div>

                {!n.isRead && (
                  <button
                    type="button"
                    onClick={() => markNotificationRead(n._id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 shrink-0 cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5 text-[#66b032]" />
                    <span>Mark read</span>
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
