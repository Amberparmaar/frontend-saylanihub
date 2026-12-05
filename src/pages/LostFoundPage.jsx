import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  PackageSearch,
  CheckCircle2,
  Trash2,
  MessageSquare,
  FileText,
  Sparkles,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import StatusBadge from '../components/StatusBadge.jsx';
import EmptyState from '../components/EmptyState.jsx';
import TableSkeleton from '../components/TableSkeleton.jsx';
import LostFoundModal from '../components/LostFoundModal.jsx';
import { apiRequest } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useSocket } from '../context/SocketContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { animatePageEntrance } from '../animations/gsapHelpers.js';

export default function LostFoundPage() {
  const { user } = useAuth();
  const { socket } = useSocket();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const rootRef = useRef(null);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterTab, setFilterTab] = useState('all'); // all | Lost | Found | mine
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const fetchItems = useCallback(async () => {
    try {
      const params = new URLSearchParams();
      if (filterTab === 'Lost' || filterTab === 'Found') params.set('itemType', filterTab);
      if (filterTab === 'mine') params.set('mine', 'true');
      if (searchQuery.trim()) params.set('search', searchQuery.trim());

      const res = await apiRequest(`/api/lost-found?${params.toString()}`);
      setItems(res.data.items || []);
    } catch (err) {
      addToast({ title: 'Could not load items', message: err.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  }, [filterTab, searchQuery, addToast]);

  useEffect(() => {
    fetchItems();
  }, [fetchItems]);

  useEffect(() => {
    if (!loading) return animatePageEntrance(rootRef.current);
  }, [loading]);

  useEffect(() => {
    if (!socket) return;
    const reload = () => fetchItems();
    socket.on('lostFound:created', reload);
    socket.on('lostFound:updated', reload);
    socket.on('lostFound:deleted', reload);
    return () => {
      socket.off('lostFound:created', reload);
      socket.off('lostFound:updated', reload);
      socket.off('lostFound:deleted', reload);
    };
  }, [socket, fetchItems]);

  const handleToggleStatus = async (item) => {
    const nextStatus = item.status === 'Pending' ? 'Found' : 'Pending';
    try {
      await apiRequest(`/api/lost-found/${item._id}/status`, {
        method: 'PATCH',
        body: { status: nextStatus },
      });
      addToast({
        title: 'Status Updated',
        message: `"${item.title}" is now marked ${nextStatus}.`,
        type: 'success',
      });
      fetchItems();
    } catch (err) {
      addToast({ title: 'Update Failed', message: err.message, type: 'error' });
    }
  };

  const handleDelete = async (item) => {
    try {
      await apiRequest(`/api/lost-found/${item._id}`, { method: 'DELETE' });
      addToast({ title: 'Post Deleted', message: `"${item.title}" was removed.`, type: 'info' });
      setItems((prev) => prev.filter((i) => i._id !== item._id));
    } catch (err) {
      addToast({ title: 'Delete Failed', message: err.message, type: 'error' });
    }
  };

  const handleStartChat = async (item) => {
    const ownerId = item.createdBy?._id || item.createdBy;
    try {
      const res = await apiRequest('/api/chat/rooms', {
        method: 'POST',
        body: {
          name: `Item: ${item.title}`,
          topicType: 'lost_found',
          referenceId: item._id,
          participantIds: ownerId ? [String(ownerId)] : [],
        },
      });
      navigate('/chat', { state: { roomId: res.data.room._id } });
    } catch (err) {
      addToast({ title: 'Chat Error', message: err.message, type: 'error' });
    }
  };

  return (
    <DashboardLayout title="Lost & Found">
      <div ref={rootRef} className="space-y-6">
        {/* Toolbar */}
        <section
          data-gsap="hero"
          className="bg-white border border-slate-200/80 rounded-xl p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
        >
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
              {[
                { id: 'all', label: 'All Posts' },
                { id: 'Lost', label: 'Lost' },
                { id: 'Found', label: 'Found' },
                { id: 'mine', label: 'My Posts' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterTab(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap cursor-pointer ${
                    filterTab === tab.id
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search item, keyword, location..."
                className="w-full pl-9 pr-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
              />
            </div>

            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-lg bg-[#0057a8] text-white text-sm font-medium hover:bg-[#00468a] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Post Lost / Found</span>
            </button>
          </div>
        </section>

        {/* Items Grid */}
        {loading ? (
          <TableSkeleton rows={4} />
        ) : items.length === 0 ? (
          <EmptyState
            icon={PackageSearch}
            title="No Lost & Found posts match your filter"
            description="Report a lost belonging or post an item found on campus. Our keyword matcher automatically notifies potential owners."
            actionLabel="Post First Item"
            onAction={() => setModalOpen(true)}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {items.map((item) => {
              const ownerId = item.createdBy?._id || item.createdBy;
              const isOwner = String(ownerId) === String(user?._id);
              const canManage = isOwner || user?.role === 'admin' || user?.role === 'staff';
              const canDelete = isOwner || user?.role === 'admin';

              return (
                <article
                  key={item._id}
                  data-gsap="stagger"
                  className="bg-white border border-slate-200/80 rounded-xl overflow-hidden flex flex-col justify-between hover:border-slate-300 transition-colors"
                >
                  <div>
                    {/* Media Slot with Zero-Broken-Image Policy */}
                    {item.mediaUrl ? (
                      item.mediaType === 'pdf' ? (
                        <a
                          href={item.mediaUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="h-40 bg-slate-50 border-b border-slate-100 flex flex-col items-center justify-center gap-2 text-[#0057a8] hover:bg-slate-100/80 transition-colors"
                        >
                          <FileText className="w-7 h-7" />
                          <span className="text-xs font-medium">View Attached PDF</span>
                        </a>
                      ) : (
                        <div className="h-44 bg-slate-100 border-b border-slate-100 overflow-hidden">
                          <img
                            src={item.mediaUrl}
                            alt={item.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.currentTarget.style.display = 'none';
                            }}
                          />
                        </div>
                      )
                    ) : (
                      <div className="h-28 bg-gradient-to-br from-slate-50 to-slate-100/80 border-b border-slate-100 px-5 flex items-center justify-between">
                        <span className="text-xs font-medium text-slate-500">
                          {item.category} · {item.location}
                        </span>
                        <PackageSearch className="w-6 h-6 text-slate-300" aria-hidden="true" />
                      </div>
                    )}

                    <div className="p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="text-xs text-slate-500 mb-1">
                            {item.itemType} · {item.category} · {item.location}
                          </div>
                          <h3 className="text-base font-semibold text-slate-900 leading-snug">
                            {item.title}
                          </h3>
                        </div>
                        <StatusBadge status={item.status} />
                      </div>

                      <p className="mt-2.5 text-sm text-slate-600 line-clamp-3 leading-relaxed">
                        {item.description}
                      </p>

                      {/* Smart Keyword Suggestions */}
                      {item.suggestedMatches?.length > 0 && (
                        <div className="mt-4 pt-3.5 border-t border-slate-100">
                          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#0057a8] mb-2">
                            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Suggested Keyword Matches</span>
                          </div>
                          <ul className="space-y-1.5">
                            {item.suggestedMatches.map((m) => (
                              <li
                                key={m._id}
                                className="flex items-center justify-between gap-2 text-xs bg-slate-50 rounded-lg px-2.5 py-1.5"
                              >
                                <span className="text-slate-700 truncate">
                                  {m.itemType}: {m.title}
                                </span>
                                <span className="font-mono tabular-nums text-[#66b032] font-semibold shrink-0">
                                  {m.score}%
                                </span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="px-5 py-3.5 bg-slate-50/60 border-t border-slate-100 flex items-center justify-between gap-2">
                    <span className="text-xs text-slate-500 truncate">
                      By {item.createdBy?.name || 'Member'}
                    </span>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleStartChat(item)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                        title="Open chat thread about this item"
                      >
                        <MessageSquare className="w-3.5 h-3.5 text-[#0057a8]" />
                        <span>Chat</span>
                      </button>

                      {canManage && (
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(item)}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-md border border-slate-200 bg-white text-xs font-medium text-slate-700 hover:bg-slate-50 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#66b032]" />
                          <span>{item.status === 'Pending' ? 'Mark Found' : 'Reopen'}</span>
                        </button>
                      )}

                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          className="p-1.5 rounded-md text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          aria-label="Delete item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <LostFoundModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onCreated={() => fetchItems()}
      />
    </DashboardLayout>
  );
}
