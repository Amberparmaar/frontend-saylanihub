import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  MessageSquareWarning,
  MessageSquare,
  FileText,
  Trash2,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import EmptyState from '../components/EmptyState.jsx';
import TableSkeleton from '../components/TableSkeleton.jsx';
import ComplaintModal from '../components/ComplaintModal.jsx';
import { apiRequest } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useSocket } from '../context/SocketContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { animatePageEntrance } from '../animations/gsapHelpers.js';

const CATEGORIES = [
  'All',
  'Internet',
  'Electricity',
  'Water',
  'Maintenance',
  'Lab Equipment',
  'Security',
  'Other',
];

export default function ComplaintsPage() {
  const { user } = useAuth();
  const { socket } = useSocket();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const rootRef = useRef(null);

  const isStaffOrAdmin = user?.role === 'admin' || user?.role === 'staff';

  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const fetchComplaints = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (statusFilter !== 'All') params.set('status', statusFilter);
      if (categoryFilter !== 'All') params.set('category', categoryFilter);
      if (searchQuery.trim()) params.set('search', searchQuery.trim());

      const res = await apiRequest(`/api/complaints?${params.toString()}`);
      setComplaints(res.data.complaints || []);
    } catch (err) {
      addToast({ title: 'Could not load complaints', message: err.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  }, [statusFilter, categoryFilter, searchQuery, addToast]);

  useEffect(() => {
    fetchComplaints();
  }, [fetchComplaints]);

  useEffect(() => {
    if (!loading) return animatePageEntrance(rootRef.current);
  }, [loading]);

  useEffect(() => {
    if (!socket) return;
    const reload = () => fetchComplaints();
    socket.on('complaint:created', reload);
    socket.on('complaint:updated', reload);
    return () => {
      socket.off('complaint:created', reload);
      socket.off('complaint:updated', reload);
    };
  }, [socket, fetchComplaints]);

  const handleStatusChange = async (complaint, nextStatus) => {
    try {
      await apiRequest(`/api/complaints/${complaint._id}/status`, {
        method: 'PATCH',
        body: { status: nextStatus },
      });
      addToast({
        title: 'Complaint Updated',
        message: `"${complaint.title}" moved to ${nextStatus}.`,
        type: 'success',
      });
      fetchComplaints();
    } catch (err) {
      addToast({ title: 'Update Failed', message: err.message, type: 'error' });
    }
  };

  const handleDelete = async (complaint) => {
    try {
      await apiRequest(`/api/complaints/${complaint._id}`, { method: 'DELETE' });
      addToast({ title: 'Complaint Removed', message: `"${complaint.title}" deleted.`, type: 'info' });
      setComplaints((prev) => prev.filter((c) => c._id !== complaint._id));
    } catch (err) {
      addToast({ title: 'Action Failed', message: err.message, type: 'error' });
    }
  };

  const handleOpenSupportThread = async (complaint) => {
    const submitterId = complaint.submittedBy?._id || complaint.submittedBy;
    try {
      const res = await apiRequest('/api/chat/rooms', {
        method: 'POST',
        body: {
          name: `Ticket: ${complaint.title}`,
          topicType: 'complaint',
          referenceId: complaint._id,
          participantIds: submitterId ? [String(submitterId)] : [],
        },
      });
      navigate('/chat', { state: { roomId: res.data.room._id } });
    } catch (err) {
      addToast({ title: 'Chat Error', message: err.message, type: 'error' });
    }
  };

  return (
    <DashboardLayout title="Campus Complaints">
      <div ref={rootRef} className="space-y-6">
        {/* Toolbar */}
        <section
          data-gsap="hero"
          className="bg-white border border-slate-200/80 rounded-xl p-4 sm:p-5 flex flex-col xl:flex-row xl:items-center justify-between gap-4"
        >
          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {['All', 'Submitted', 'In Progress', 'Resolved'].map((st) => (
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

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-3 py-2 rounded-lg border border-slate-200 text-xs font-medium bg-white text-slate-700 focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20"
              aria-label="Filter by category"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat === 'All' ? 'All Categories' : cat}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search complaints..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
              />
            </div>

            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#66b032] text-white text-sm font-medium hover:bg-[#579929] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Submit Complaint</span>
            </button>
          </div>
        </section>

        {/* Complaints Table */}
        {loading ? (
          <TableSkeleton rows={5} />
        ) : complaints.length === 0 ? (
          <EmptyState
            icon={MessageSquareWarning}
            title="No complaints found"
            description="Submit an infrastructure, internet, electricity, water, or maintenance complaint and track real-time resolution updates."
            actionLabel="Submit Complaint"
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
                    <th className="py-3 px-5 font-medium">Complaint & Location</th>
                    <th className="py-3 px-4 font-medium">Category</th>
                    <th className="py-3 px-4 font-medium">Priority</th>
                    <th className="py-3 px-4 font-medium">Status</th>
                    <th className="py-3 px-4 font-medium">Submitted</th>
                    <th className="py-3 px-5 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {complaints.map((c) => {
                    const submitterId = c.submittedBy?._id || c.submittedBy;
                    const isOwner = String(submitterId) === String(user?._id);
                    const canWithdraw =
                      user?.role === 'admin' || (isOwner && c.status === 'Submitted');

                    return (
                      <tr key={c._id} className="hover:bg-slate-50/70 transition-colors align-top">
                        <td className="py-4 px-5 max-w-md">
                          <div className="font-semibold text-slate-900">{c.title}</div>
                          <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                            {c.description}
                          </p>
                          <div className="text-xs text-slate-400 mt-1.5 flex flex-wrap items-center gap-2">
                            <span>{c.location}</span>
                            <span>·</span>
                            <span>By {c.submittedBy?.name || 'Member'}</span>
                            {c.attachmentUrl && (
                              <>
                                <span>·</span>
                                <a
                                  href={c.attachmentUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 text-[#0057a8] hover:underline font-medium"
                                >
                                  <FileText className="w-3 h-3" />
                                  Attachment
                                </a>
                              </>
                            )}
                          </div>
                        </td>
                        <td className="py-4 px-4 text-xs font-medium text-slate-700 whitespace-nowrap">
                          {c.category}
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          <StatusBadge status={c.priority} />
                        </td>
                        <td className="py-4 px-4 whitespace-nowrap">
                          {isStaffOrAdmin ? (
                            <select
                              value={c.status}
                              onChange={(e) => handleStatusChange(c, e.target.value)}
                              className="px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs font-medium bg-white text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 cursor-pointer"
                              aria-label={`Update status for ${c.title}`}
                            >
                              <option value="Submitted">Submitted</option>
                              <option value="In Progress">In Progress</option>
                              <option value="Resolved">Resolved</option>
                            </select>
                          ) : (
                            <StatusBadge status={c.status} />
                          )}
                        </td>
                        <td className="py-4 px-4 text-xs font-mono tabular-nums text-slate-500 whitespace-nowrap">
                          {new Date(c.createdAt).toLocaleDateString()}
                        </td>
                        <td className="py-4 px-5 text-right whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleOpenSupportThread(c)}
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                            >
                              <MessageSquare className="w-3.5 h-3.5 text-[#0057a8]" />
                              <span>Support</span>
                            </button>
                            {canWithdraw && (
                              <button
                                type="button"
                                onClick={() => handleDelete(c)}
                                className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                                aria-label="Delete complaint"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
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

      <ComplaintModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={() => fetchComplaints()}
      />
    </DashboardLayout>
  );
}
