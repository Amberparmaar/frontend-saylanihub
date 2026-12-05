import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  MessageSquareWarning,
  Users,
  Bell,
  ArrowUpRight,
  Plus,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import StatCard from '../components/StatCard.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import ActivityChart from '../components/ActivityChart.jsx';
import TableSkeleton from '../components/TableSkeleton.jsx';
import { apiRequest } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useSocket } from '../context/SocketContext.jsx';
import { animatePageEntrance } from '../animations/gsapHelpers.js';

export default function DashboardPage() {
  const { user } = useAuth();
  const { socket } = useSocket();
  const rootRef = useRef(null);

  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchSummary = useCallback(async () => {
    try {
      const res = await apiRequest('/api/auth/dashboard-summary');
      setSummary(res.data);
    } catch {
      // handled gracefully
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSummary();
  }, [fetchSummary]);

  useEffect(() => {
    if (!loading) {
      return animatePageEntrance(rootRef.current);
    }
  }, [loading]);

  useEffect(() => {
    if (!socket) return;
    const refresh = () => fetchSummary();
    socket.on('lostFound:created', refresh);
    socket.on('lostFound:updated', refresh);
    socket.on('complaint:created', refresh);
    socket.on('complaint:updated', refresh);
    socket.on('volunteer:created', refresh);
    socket.on('volunteer:updated', refresh);
    return () => {
      socket.off('lostFound:created', refresh);
      socket.off('lostFound:updated', refresh);
      socket.off('complaint:created', refresh);
      socket.off('complaint:updated', refresh);
      socket.off('volunteer:created', refresh);
      socket.off('volunteer:updated', refresh);
    };
  }, [socket, fetchSummary]);

  const stats = summary?.stats || {};
  const categoryEntries = Object.entries(summary?.categoryBreakdown || {});
  const totalComplaints = stats.totalComplaints || 0;

  return (
    <DashboardLayout title="Campus Overview">
      <div ref={rootRef} className="space-y-6">
        {/* Welcome Header Row */}
        <section
          data-gsap="hero"
          className="bg-white border border-slate-200/80 rounded-xl p-6 flex flex-col md:flex-row md:items-center justify-between gap-4"
        >
          <div>
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
              Assalam-o-Alaikum, {user?.name}
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              {user?.role === 'admin' || user?.role === 'staff'
                ? 'Review campus complaints, manage volunteer rosters, and oversee Lost & Found matches.'
                : 'Track your reported items, facility complaints, and upcoming volunteer shifts in one place.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              to="/lost-found"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0057a8] text-white text-sm font-medium hover:bg-[#00468a] transition-colors whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              Post Item
            </Link>
            <Link
              to="/complaints"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              Submit Complaint
            </Link>
          </div>
        </section>

        {/* 4-Column KPI Strip */}
        <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            label="Lost & Found Posts"
            value={loading ? '—' : stats.totalLostFound ?? 0}
            caption={`${stats.resolvedItemsCount ?? 0} marked as found`}
            icon={Search}
            accent="blue"
          />
          <StatCard
            label={user?.role === 'student' ? 'My Complaints' : 'Campus Complaints'}
            value={loading ? '—' : stats.totalComplaints ?? 0}
            caption={`${stats.inProgressComplaints ?? 0} in progress · ${stats.resolvedComplaints ?? 0} resolved`}
            icon={MessageSquareWarning}
            accent="amber"
          />
          <StatCard
            label={user?.role === 'student' ? 'My Volunteer Shifts' : 'Registered Volunteers'}
            value={loading ? '—' : stats.totalVolunteers ?? 0}
            caption={`${stats.approvedVolunteers ?? 0} approved`}
            icon={Users}
            accent="green"
          />
          <StatCard
            label="Unread Notifications"
            value={loading ? '—' : stats.unreadNotifications ?? 0}
            caption="Real-time status & match alerts"
            icon={Bell}
            accent="blue"
          />
        </section>

        {/* Chart + Complaint Category Breakdown */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6" data-gsap="scroll">
          <div className="lg:col-span-2">
            <ActivityChart data={summary?.activitySeries || []} />
          </div>

          <div className="bg-white border border-slate-200/80 rounded-xl p-5 flex flex-col justify-between">
            <div>
              <h3 className="text-base font-semibold text-slate-900">Complaints by Category</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Distribution across campus facility services
              </p>

              <div className="mt-5 space-y-3.5">
                {categoryEntries.length === 0 ? (
                  <p className="text-sm text-slate-500 py-8 text-center">
                    No complaints recorded yet.
                  </p>
                ) : (
                  categoryEntries.map(([category, count]) => {
                    const pct = totalComplaints > 0 ? Math.round((count / totalComplaints) * 100) : 0;
                    return (
                      <div key={category} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-medium text-slate-700">{category}</span>
                          <span className="font-mono tabular-nums text-slate-500">
                            {count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                          <div
                            className="h-full rounded-full bg-[#0057a8]"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            <Link
              to="/complaints"
              className="mt-6 inline-flex items-center justify-between text-xs font-medium text-[#0057a8] hover:underline pt-3 border-t border-slate-100"
            >
              <span>Manage complaints</span>
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>
        </section>

        {/* Recent Records Tables */}
        {loading ? (
          <TableSkeleton rows={4} />
        ) : (
          <section className="grid grid-cols-1 xl:grid-cols-2 gap-6" data-gsap="scroll">
            {/* Recent Lost & Found */}
            <div className="bg-white border border-slate-200/80 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">Recent Lost & Found</h3>
                  <p className="text-xs text-slate-500">Latest campus listings</p>
                </div>
                <Link
                  to="/lost-found"
                  className="text-xs font-medium text-[#0057a8] hover:underline whitespace-nowrap"
                >
                  View all
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50/70 text-xs text-slate-500 border-b border-slate-100">
                    <tr>
                      <th className="py-2.5 px-5 font-medium">Item</th>
                      <th className="py-2.5 px-4 font-medium">Type</th>
                      <th className="py-2.5 px-5 font-medium text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(summary?.recentLostFound || []).length === 0 ? (
                      <tr>
                        <td colSpan={3} className="py-8 px-5 text-center text-sm text-slate-500">
                          No Lost & Found posts yet.
                        </td>
                      </tr>
                    ) : (
                      summary.recentLostFound.map((item) => (
                        <tr key={item._id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 px-5">
                            <div className="font-medium text-slate-900 truncate max-w-[220px]">
                              {item.title}
                            </div>
                            <div className="text-xs text-slate-500">
                              {item.category} · {item.location}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-xs font-medium text-slate-600">
                            {item.itemType}
                          </td>
                          <td className="py-3 px-5 text-right">
                            <StatusBadge status={item.status} />
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Recent Complaints */}
            <div className="bg-white border border-slate-200/80 rounded-xl overflow-hidden">
              <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">Recent Complaints</h3>
                  <p className="text-xs text-slate-500">Facility & lab support tickets</p>
                </div>
                <Link
                  to="/complaints"
                  className="text-xs font-medium text-[#0057a8] hover:underline whitespace-nowrap"
                >
                  View all
                </Link>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50/70 text-xs text-slate-500 border-b border-slate-100">
                    <tr>
                      <th className="py-2.5 px-5 font-medium">Complaint</th>
                      <th className="py-2.5 px-4 font-medium">Category</th>
                      <th className="py-2.5 px-5 font-medium text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {(summary?.recentComplaints || []).length === 0 ? (
                      <tr>
                        <td colSpan={3} className="py-8 px-5 text-center text-sm text-slate-500">
                          No complaints submitted yet.
                        </td>
                      </tr>
                    ) : (
                      summary.recentComplaints.map((c) => (
                        <tr key={c._id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 px-5">
                            <div className="font-medium text-slate-900 truncate max-w-[220px]">
                              {c.title}
                            </div>
                            <div className="text-xs text-slate-500">
                              {c.submittedBy?.name || 'Member'} · {c.location}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-xs font-medium text-slate-600">
                            {c.category}
                          </td>
                          <td className="py-3 px-5 text-right">
                            <StatusBadge status={c.status} />
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        )}

        {/* Recent Volunteers Table */}
        {!loading && (
          <section
            data-gsap="scroll"
            className="bg-white border border-slate-200/80 rounded-xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-slate-900">Volunteer Roster</h3>
                <p className="text-xs text-slate-500">Campus event registrations and schedules</p>
              </div>
              <Link
                to="/volunteers"
                className="text-xs font-medium text-[#0057a8] hover:underline whitespace-nowrap"
              >
                Open Volunteer Module
              </Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50/70 text-xs text-slate-500 border-b border-slate-100">
                  <tr>
                    <th className="py-2.5 px-5 font-medium">Volunteer</th>
                    <th className="py-2.5 px-4 font-medium">Event</th>
                    <th className="py-2.5 px-4 font-medium">Availability</th>
                    <th className="py-2.5 px-5 font-medium text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(summary?.recentVolunteers || []).length === 0 ? (
                    <tr>
                      <td colSpan={4} className="py-8 px-5 text-center text-sm text-slate-500">
                        No volunteer registrations yet.
                      </td>
                    </tr>
                  ) : (
                    summary.recentVolunteers.map((v) => (
                      <tr key={v._id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-5 font-medium text-slate-900">{v.name}</td>
                        <td className="py-3 px-4 text-slate-600">{v.event}</td>
                        <td className="py-3 px-4 text-slate-500 text-xs">{v.availability}</td>
                        <td className="py-3 px-5 text-right">
                          <StatusBadge status={v.status} />
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    </DashboardLayout>
  );
}
