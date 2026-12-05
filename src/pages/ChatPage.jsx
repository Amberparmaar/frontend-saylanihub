import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useLocation } from 'react-router-dom';
import { Send, Plus, MessagesSquare, Hash, Loader2 } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout.jsx';
import EmptyState from '../components/EmptyState.jsx';
import { apiRequest } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';
import { useSocket } from '../context/SocketContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function ChatPage() {
  const { user } = useAuth();
  const { socket, onlineUserIds } = useSocket();
  const { addToast } = useToast();
  const location = useLocation();

  const [rooms, setRooms] = useState([]);
  const [activeRoomId, setActiveRoomId] = useState(location.state?.roomId || null);
  const [messages, setMessages] = useState([]);
  const [loadingRooms, setLoadingRooms] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [draft, setDraft] = useState('');
  const [sending, setSending] = useState(false);
  const [typingUser, setTypingUser] = useState(null);
  const [newThreadTitle, setNewThreadTitle] = useState('');
  const [creatingRoom, setCreatingRoom] = useState(false);

  const messagesEndRef = useRef(null);
  const typingTimerRef = useRef(null);

  const fetchRooms = useCallback(async () => {
    try {
      const res = await apiRequest('/api/chat/rooms');
      const list = res.data.rooms || [];
      setRooms(list);
      setActiveRoomId((prev) => prev || list[0]?._id || null);
    } catch (err) {
      addToast({ title: 'Could not load chat rooms', message: err.message, type: 'error' });
    } finally {
      setLoadingRooms(false);
    }
  }, [addToast]);

  useEffect(() => {
    fetchRooms();
  }, [fetchRooms]);

  useEffect(() => {
    if (!activeRoomId) return;
    let cancelled = false;
    setLoadingMessages(true);

    apiRequest(`/api/chat/rooms/${activeRoomId}/messages`)
      .then((res) => {
        if (!cancelled) {
          setMessages(res.data.messages || []);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          addToast({ title: 'Failed to load messages', message: err.message, type: 'error' });
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingMessages(false);
      });

    if (socket) {
      socket.emit('room:join', activeRoomId);
    }

    return () => {
      cancelled = true;
      if (socket) {
        socket.emit('room:leave', activeRoomId);
      }
    };
  }, [activeRoomId, socket, addToast]);

  useEffect(() => {
    if (!socket) return;

    const onIncomingMessage = ({ roomId, message }) => {
      if (!message) return;
      setRooms((prev) =>
        prev.map((r) =>
          String(r._id) === String(roomId)
            ? {
                ...r,
                lastMessagePreview: message.content.slice(0, 90),
                lastMessageAt: message.createdAt,
              }
            : r
        )
      );

      if (String(roomId) === String(activeRoomId)) {
        setMessages((prev) => {
          if (prev.some((m) => String(m._id) === String(message._id))) return prev;
          return [...prev, message];
        });
      }
    };

    const onTyping = ({ roomId, userId, userName, isTyping }) => {
      if (String(roomId) !== String(activeRoomId)) return;
      if (String(userId) === String(user?._id)) return;
      setTypingUser(isTyping ? userName : null);
    };

    socket.on('chat:message', onIncomingMessage);
    socket.on('chat:typing', onTyping);

    return () => {
      socket.off('chat:message', onIncomingMessage);
      socket.off('chat:typing', onTyping);
    };
  }, [socket, activeRoomId, user]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleDraftChange = (val) => {
    setDraft(val);
    if (socket && activeRoomId) {
      socket.emit('chat:typing', { roomId: activeRoomId, isTyping: val.length > 0 });
      clearTimeout(typingTimerRef.current);
      typingTimerRef.current = setTimeout(() => {
        socket.emit('chat:typing', { roomId: activeRoomId, isTyping: false });
      }, 1500);
    }
  };

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!draft.trim() || !activeRoomId || sending) return;

    const content = draft.trim();
    setDraft('');
    setSending(true);
    try {
      const res = await apiRequest(`/api/chat/rooms/${activeRoomId}/messages`, {
        method: 'POST',
        body: { content },
      });
      const sent = res.data.message;
      setMessages((prev) => {
        if (prev.some((m) => String(m._id) === String(sent._id))) return prev;
        return [...prev, sent];
      });
      if (socket) {
        socket.emit('chat:typing', { roomId: activeRoomId, isTyping: false });
      }
    } catch (err) {
      setDraft(content);
      addToast({ title: 'Message not sent', message: err.message, type: 'error' });
    } finally {
      setSending(false);
    }
  };

  const handleCreateThread = async (e) => {
    e.preventDefault();
    if (!newThreadTitle.trim()) return;
    setCreatingRoom(true);
    try {
      const res = await apiRequest('/api/chat/rooms', {
        method: 'POST',
        body: {
          name: newThreadTitle.trim(),
          topicType: 'support',
        },
      });
      setNewThreadTitle('');
      await fetchRooms();
      setActiveRoomId(res.data.room._id);
    } catch (err) {
      addToast({ title: 'Could not create thread', message: err.message, type: 'error' });
    } finally {
      setCreatingRoom(false);
    }
  };

  const activeRoom = rooms.find((r) => String(r._id) === String(activeRoomId));

  return (
    <DashboardLayout title="Campus Real-Time Chat">
      <div className="bg-white border border-slate-200/80 rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[560px] h-[calc(100vh-11rem)]">
        {/* Rooms Sidebar */}
        <aside className="lg:col-span-4 border-b lg:border-b-0 lg:border-r border-slate-200/80 flex flex-col bg-slate-50/40 min-h-0">
          <div className="p-4 border-b border-slate-200/80 space-y-3 bg-white">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">Campus Channels & Threads</h2>
              <span className="text-xs font-mono tabular-nums text-slate-500">
                {onlineUserIds.length} online
              </span>
            </div>

            <form onSubmit={handleCreateThread} className="flex items-center gap-2">
              <input
                type="text"
                value={newThreadTitle}
                onChange={(e) => setNewThreadTitle(e.target.value)}
                placeholder="Start new support thread..."
                className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 text-xs focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
              />
              <button
                type="submit"
                disabled={creatingRoom || !newThreadTitle.trim()}
                className="p-1.5 rounded-lg bg-[#0057a8] text-white hover:bg-[#00468a] disabled:opacity-50 cursor-pointer"
                aria-label="Create support thread"
              >
                <Plus className="w-4 h-4" />
              </button>
            </form>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {loadingRooms ? (
              <div className="p-5 text-xs text-slate-500">Loading channels...</div>
            ) : (
              rooms.map((room) => {
                const isSelected = String(room._id) === String(activeRoomId);
                return (
                  <button
                    key={room._id}
                    type="button"
                    onClick={() => setActiveRoomId(room._id)}
                    className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer ${
                      isSelected ? 'bg-[#0057a8]/10' : 'hover:bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 text-sm font-semibold truncate ${
                          isSelected ? 'text-[#0057a8]' : 'text-slate-900'
                        }`}
                      >
                        <Hash className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{room.name}</span>
                      </span>
                      <span className="text-[11px] text-slate-400 shrink-0">
                        {room.topicType === 'lost_found'
                          ? 'Lost/Found'
                          : room.topicType === 'complaint'
                          ? 'Ticket'
                          : 'Channel'}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-1 truncate">
                      {room.lastMessagePreview || 'No messages yet'}
                    </p>
                  </button>
                );
              })
            )}
          </div>
        </aside>

        {/* Active Chat Thread */}
        <section className="lg:col-span-8 flex flex-col min-h-0 bg-white">
          {!activeRoom ? (
            <div className="flex-1 flex items-center justify-center p-6">
              <EmptyState
                icon={MessagesSquare}
                title="Select a conversation"
                description="Choose a campus channel or create a support thread to chat in real time with staff and peers."
              />
            </div>
          ) : (
            <>
              <div className="px-5 py-3.5 border-b border-slate-200/80 flex items-center justify-between">
                <div>
                  <h3 className="text-base font-semibold text-slate-900">{activeRoom.name}</h3>
                  <p className="text-xs text-slate-500">
                    Real-time Socket.io thread · {activeRoom.isPublicChannel ? 'Open Campus Channel' : 'Direct Coordination'}
                  </p>
                </div>
                {typingUser && (
                  <span className="text-xs text-[#66b032] font-medium">
                    {typingUser} is typing...
                  </span>
                )}
              </div>

              <div className="flex-1 overflow-y-auto p-5 space-y-3.5 bg-[#F6F8FB]/50">
                {loadingMessages ? (
                  <div className="flex items-center justify-center h-full text-sm text-slate-500 gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Loading messages...</span>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="h-full flex items-center justify-center text-sm text-slate-500">
                    No messages yet. Say Assalam-o-Alaikum to start the thread.
                  </div>
                ) : (
                  messages.map((msg) => {
                    const senderId = msg.sender?._id || msg.sender;
                    const isSelf = String(senderId) === String(user?._id);
                    return (
                      <div
                        key={msg._id}
                        className={`flex flex-col ${isSelf ? 'items-end' : 'items-start'}`}
                      >
                        <div className="flex items-center gap-2 mb-1 px-1 text-[11px] text-slate-500">
                          <span className="font-medium text-slate-700">
                            {isSelf ? 'You' : msg.sender?.name || 'Member'}
                          </span>
                          <span>·</span>
                          <span className="font-mono tabular-nums">
                            {new Date(msg.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </span>
                        </div>
                        <div
                          className={`max-w-[78%] rounded-xl px-4 py-2.5 text-sm leading-relaxed ${
                            isSelf
                              ? 'bg-[#0057a8] text-white'
                              : 'bg-white border border-slate-200/80 text-slate-800'
                          }`}
                        >
                          {msg.content}
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              <form
                onSubmit={handleSendMessage}
                className="p-4 border-t border-slate-200/80 bg-white flex items-center gap-3"
              >
                <input
                  type="text"
                  value={draft}
                  onChange={(e) => handleDraftChange(e.target.value)}
                  placeholder={`Message ${activeRoom.name}...`}
                  className="flex-1 px-4 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
                />
                <button
                  type="submit"
                  disabled={!draft.trim() || sending}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#66b032] text-white text-sm font-medium hover:bg-[#579929] disabled:opacity-50 transition-colors shrink-0 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span className="hidden sm:inline">Send</span>
                </button>
              </form>
            </>
          )}
        </section>
      </div>
    </DashboardLayout>
  );
}
