import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Plus, Search, Users, Download, Trash2 } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import EmptyState from '../components/EmptyState.jsx';
import TableSkeleton from '../components/TableSkeleton.jsx';
import VolunteerModal from '../components/VolunteerModal.jsx';
import { apiRequest } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useSocket } from '../context/SocketContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { animatePageEntrance } from '../animations/gsapHelpers.js';

export default function VolunteersPage() {
  const { user } = useAuth();
  const { socket } = useSocket();
  const { addToast } = useToast();
  const rootRef = useRef(null);

  const isStaffOrAdmin = user?.role === 'admin' || user?.role === 'staff';

  const [volunteers, setVolunteers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const fetchVolunteers = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'All') params.set('status', statusFilter);
      if (searchQuery.trim()) params.set('search', searchQuery.trim());

      const res = await apiRequest(`/api/volunteers?${params.toString()}`);
      setVolunteers(res.data.volunteers || []);
    } catch (err) {
      addToast({ title: 'Could not load volunteers', message: err.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  }, [statusFilter, searchQuery, addToast]);

  useEffect(() => {
    fetchVolunteers();
  }, [fetchVolunteers]);

  useEffect(() => {
    if (!loading) return animatePageEntrance(rootRef.current);
  }, [loading]);

  useEffect(() => {
    if (!socket) return;
    const reload = () => fetchVolunteers();
    socket.on('volunteer:created', reload);
    socket.on('volunteer:updated', reload);
    return () => {
      socket.off('volunteer:created', reload);
      socket.off('volunteer:updated', reload);
    };
  }, [socket, fetchVolunteers]);

  const handleStatusChange = async (vol, nextStatus) => {
    try {
      await apiRequest(`/api/volunteers/${vol._id}/status`, {
        method: 'PATCH',
        body: { status: nextStatus },
      });
      addToast({
        title: 'Volunteer Status Updated',
        message: `${vol.name} marked as ${nextStatus}.`,
        type: 'success',
      });
      fetchVolunteers();
    } catch (err) {
      addToast({ title: 'Update Failed', message: err.message, type: 'error' });
    }
  };

  const handleDelete = async (vol) => {
    try {
      await apiRequest(`/api/volunteers/${vol._id}`, { method: 'DELETE' });
      addToast({ title: 'Registration Removed', message: `${vol.name} removed.`, type: 'info' });
      setVolunteers((prev) => prev.filter((v) => v._id !== vol._id));
    } catch (err) {
      addToast({ title: 'Delete Failed', message: err.message, type: 'error' });
    }
  };

  const handleExportCsv = () => {
    if (volunteers.length === 0) return;
    const header = ['Name', 'Email', 'Phone', 'Event', 'Availability', 'Skills', 'Status'];
    const rows = volunteers.map((v) =>
      [v.name, v.email, v.phone, v.event, v.availability, v.skills, v.status]
        .map((cell) => `"${String(cell || '').replace(/"/g, '""')}"`)
        .join(',')
    );
    const csv = [header.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'saylani-volunteers.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <DashboardLayout title="Volunteer Registration">
      <div ref={rootRef} className="space-y-6">
        {/* Toolbar */}
        <section
          data-gsap="hero"
          className="bg-white border border-slate-200/80 rounded-xl p-4 sm:p-5 flex flex-col xl:flex-row xl:items-center justify-between gap-4"
        >
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg self-start">
            {['All', 'Pending', 'Approved', 'Completed'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                  statusFilter === st
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search volunteer, event, skills..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
              />
            </div>

            {isStaffOrAdmin && volunteers.length > 0 && (
              <button
                type="button"
                onClick={handleExportCsv}
                className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-slate-700 text-sm font-medium hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download CSV</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#0057a8] text-white text-sm font-medium hover:bg-[#00468a] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Register as Volunteer</span>
            </button>
          </div>
        </section>

        {/* Roster Table */}
        {loading ? (
          <TableSkeleton rows={5} />
        ) : volunteers.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No volunteer registrations yet"
            description="Sign up to support upcoming Saylani campus events, workshops, and community drives with your available schedule."
            actionLabel="Register for an Event"
            onAction={() => setModalOpen(true)}
          />
        ) : (
          <div
            data-gsap="stagger"
            className="bg-white border border-slate-200/80 rounded-xl overflow-hidden"
          >
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50/80 text-xs text-slate-500 border-b border-slate-200/80">
                  <tr>
                    <th className="py-3 px-5 font-medium">Volunteer</th>
                    <th className="py-3 px-4 font-medium">Campus Event</th>
                    <th className="py-3 px-4 font-medium">Availability</th>
                    <th className="py-3 px-4 font-medium">Skills</th>
                    <th className="py-3 px-4 font-medium">Status</th>
                    <th className="py-3 px-5 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {volunteers.map((v) => {
                    const ownerId = v.user?._id || v.user;
                    const canDelete =
                      String(ownerId) === String(user?._id) || user?.role === 'admin';

                    return (
                      <tr key={v._id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-5">
                          <div className="font-semibold text-slate-900">{v.name}</div>
                          <div className="text-xs text-slate-500">
                            {v.email || 'Campus member'}
                            {v.phone ? ` · ${v.phone}` : ''}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-slate-700 font-medium">{v.event}</td>
                        <td className="py-3.5 px-4 text-slate-600 text-xs">{v.availability}</td>
                        <td className="py-3.5 px-4 text-slate-500 text-xs">{v.skills || '—'}</td>
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          {isStaffOrAdmin ? (
                            <select
                              value={v.status}
                              onChange={(e) => handleStatusChange(v, e.target.value)}
                              className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 cursor-pointer"
                              aria-label={`Update status for ${v.name}`}
                            >
                              <option value="Pending">Pending</option>
                              <option value="Approved">Approved</option>
                              <option value="Completed">Completed</option>
                            </select>
                          ) : (
                            <StatusBadge status={v.status} />
                          )}
                        </td>
                        <td className="py-3.5 px-5 text-right whitespace-nowrap">
                          {canDelete && (
                            <button
                              type="button"
                              onClick={() => handleDelete(v)}
                              className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                              aria-label="Remove registration"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      <VolunteerModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={() => fetchVolunteers()}
      />
    </DashboardLayout>
  );
}
