import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MdSmartToy, MdSend, MdPerson, MdAdd, MdDelete,
  MdHistory, MdClose, MdChat, MdAutoAwesome,
  MdContentCopy, MdCheck, MdExpandMore,
} from 'react-icons/md';
import { useAuth } from '../context/AuthContext';
import { chatAPI } from '../services/api';
import useApi from '../hooks/useApi';
import PageHeader from '../components/ui/PageHeader';
import EmptyState from '../components/ui/EmptyState';
import { Spinner } from '../components/ui/LoadingSpinner';
import toast from 'react-hot-toast';
import clsx from 'clsx';

// ── Constants ─────────────────────────────────────────────────────────────────

const CATEGORY_OPTIONS = [
  { value: 'general',   label: 'General' },
  { value: 'career',    label: 'Career Advice' },
  { value: 'college',   label: 'College Selection' },
  { value: 'placement', label: 'Placement Prep' },
  { value: 'skill',     label: 'Skill Development' },
  { value: 'resume',    label: 'Resume Tips' },
  { value: 'interview', label: 'Interview Prep' },
  { value: 'roadmap',   label: 'Learning Roadmap' },
];

const QUICK_PROMPTS = [
  'What career path suits a CSE graduate?',
  'How do I prepare for campus placements?',
  'What skills should I learn for web development?',
  'How do I write a good resume?',
  'What are the top companies for freshers in India?',
  'How do I crack a technical interview?',
];

// ── Helpers ───────────────────────────────────────────────────────────────────

/** Format a date into a readable time string */
const formatTime = (dateStr) => {
  const d = new Date(dateStr);
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', hour12: true });
};

const formatRelativeDate = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  const now = new Date();
  const diff = now - d;
  if (diff < 60_000)          return 'Just now';
  if (diff < 3_600_000)       return `${Math.floor(diff / 60_000)}m ago`;
  if (diff < 86_400_000)      return `${Math.floor(diff / 3_600_000)}h ago`;
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' });
};

// ── Message bubble ────────────────────────────────────────────────────────────

const MessageBubble = ({ message }) => {
  const isUser = message.role === 'user';
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(message.content).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      className={clsx('flex gap-3 group', isUser ? 'flex-row-reverse' : 'flex-row')}
    >
      {/* Avatar */}
      <div className={clsx(
        'w-8 h-8 rounded-xl flex items-center justify-center text-sm shrink-0 mt-1',
        isUser
          ? 'bg-primary-500 text-white'
          : 'bg-gradient-to-br from-secondary-500 to-primary-600 text-white'
      )}>
        {isUser ? <MdPerson /> : <MdSmartToy />}
      </div>

      {/* Bubble */}
      <div className={clsx('flex flex-col max-w-[75%] sm:max-w-[70%]', isUser ? 'items-end' : 'items-start')}>
        <div className={clsx(
          'px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap break-words',
          isUser
            ? 'bg-primary-500 text-white rounded-tr-sm'
            : 'bg-white dark:bg-dark-800 text-gray-800 dark:text-gray-200 border border-gray-100 dark:border-dark-700 shadow-sm rounded-tl-sm'
        )}>
          {message.content}
        </div>

        {/* Timestamp + copy */}
        <div className={clsx(
          'flex items-center gap-2 mt-1 opacity-0 group-hover:opacity-100 transition-opacity',
          isUser ? 'flex-row-reverse' : 'flex-row'
        )}>
          {message.timestamp && (
            <span className="text-[10px] text-gray-400">{formatTime(message.timestamp)}</span>
          )}
          {!isUser && (
            <button
              onClick={handleCopy}
              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
              title="Copy message"
            >
              {copied
                ? <MdCheck className="text-sm text-green-500" />
                : <MdContentCopy className="text-sm" />
              }
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
};

// ── Typing indicator ──────────────────────────────────────────────────────────

const TypingIndicator = () => (
  <motion.div
    initial={{ opacity: 0, y: 8 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: 8 }}
    className="flex gap-3"
  >
    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-secondary-500 to-primary-600 flex items-center justify-center text-white text-sm shrink-0 mt-1">
      <MdSmartToy />
    </div>
    <div className="bg-white dark:bg-dark-800 border border-gray-100 dark:border-dark-700 shadow-sm rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="w-2 h-2 rounded-full bg-primary-400"
          animate={{ y: [0, -5, 0] }}
          transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </div>
  </motion.div>
);

// ── Sidebar history item ──────────────────────────────────────────────────────

const HistoryItem = ({ chat, isActive, onSelect, onDelete }) => (
  <div
    className={clsx(
      'group flex items-start gap-2 p-3 rounded-xl cursor-pointer transition-all',
      isActive
        ? 'bg-primary-50 dark:bg-primary-900/20 border border-primary-100 dark:border-primary-800/40'
        : 'hover:bg-gray-50 dark:hover:bg-dark-700'
    )}
    onClick={() => onSelect(chat)}
  >
    <MdChat className={clsx('text-base mt-0.5 shrink-0', isActive ? 'text-primary-500' : 'text-gray-400')} />
    <div className="flex-1 min-w-0">
      <p className={clsx(
        'text-sm font-medium truncate',
        isActive ? 'text-primary-700 dark:text-primary-300' : 'text-gray-700 dark:text-gray-300'
      )}>
        {chat.title}
      </p>
      <p className="text-xs text-gray-400 mt-0.5">{formatRelativeDate(chat.lastMessageAt)}</p>
      {chat.lastMessage && (
        <p className="text-xs text-gray-400 truncate mt-0.5">{chat.lastMessage}</p>
      )}
    </div>
    <button
      className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-all p-0.5 shrink-0"
      onClick={(e) => { e.stopPropagation(); onDelete(chat._id); }}
      title="Delete conversation"
    >
      <MdDelete className="text-sm" />
    </button>
  </div>
);

// ═══════════════════════════════════════════════════════════════════════════════
// Main Page
// ═══════════════════════════════════════════════════════════════════════════════

const AIChatbot = () => {
  const { user } = useAuth();

  // ── State ──────────────────────────────────────────────────────────────────
  const [messages,     setMessages]     = useState([]);        // current session messages
  const [activeChatId, setActiveChatId] = useState(null);      // MongoDB chat _id
  const [input,        setInput]        = useState('');
  const [category,     setCategory]     = useState('general');
  const [chatHistory,  setChatHistory]  = useState([]);        // sidebar list
  const [historyLoading, setHistoryLoading] = useState(false);
  const [isResponding, setIsResponding] = useState(false);     // AI is generating
  const [showSidebar,  setShowSidebar]  = useState(false);     // mobile sidebar toggle
  const [showCategory, setShowCategory] = useState(false);     // category dropdown

  // Prevent duplicate in-flight requests
  const requestInFlight = useRef(false);
  // Scroll target
  const bottomRef = useRef(null);
  // Input ref for focus management
  const inputRef = useRef(null);

  // ── API hooks ──────────────────────────────────────────────────────────────
  const { execute: sendMessage }  = useApi(chatAPI.send,   { showError: true });
  const { execute: fetchHistory } = useApi(chatAPI.getAll, { showError: false });
  const { execute: fetchChat }    = useApi(chatAPI.getOne, { showError: true });
  const { execute: deleteChat }   = useApi(chatAPI.delete, { showError: true });

  // ── Auto-scroll to bottom on new messages ─────────────────────────────────
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isResponding]);

  // ── Load sidebar history on mount ─────────────────────────────────────────
  const loadHistory = useCallback(async () => {
    setHistoryLoading(true);
    try {
      const res = await fetchHistory();
      setChatHistory(res?.data?.chats || []);
    } catch {
      // non-critical
    } finally {
      setHistoryLoading(false);
    }
  }, [fetchHistory]);

  useEffect(() => {
    loadHistory();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // ── Start a new blank conversation ────────────────────────────────────────
  const handleNewChat = () => {
    setMessages([]);
    setActiveChatId(null);
    setInput('');
    setCategory('general');
    setShowSidebar(false);
    inputRef.current?.focus();
  };

  // ── Load a past conversation from history ─────────────────────────────────
  const handleSelectHistory = async (chat) => {
    if (chat._id === activeChatId) { setShowSidebar(false); return; }
    try {
      const res = await fetchChat(chat._id);
      const loaded = res?.data?.chat;
      if (loaded) {
        setMessages(loaded.messages || []);
        setActiveChatId(loaded._id);
        setCategory(loaded.category || 'general');
      }
    } catch {
      // error toast shown by useApi
    }
    setShowSidebar(false);
  };

  // ── Delete a conversation ─────────────────────────────────────────────────
  const handleDeleteChat = async (id) => {
    try {
      await deleteChat(id);
      setChatHistory((prev) => prev.filter((c) => c._id !== id));
      if (activeChatId === id) handleNewChat();
      toast.success('Conversation deleted');
    } catch {
      // error toast shown by useApi
    }
  };

  // ── Send a message ────────────────────────────────────────────────────────
  const handleSend = async (text) => {
    const content = (text || input).trim();
    if (!content) return;
    if (requestInFlight.current) return;     // prevent duplicate requests
    if (content.length > 2000) {
      toast.error('Message cannot exceed 2000 characters');
      return;
    }

    // Optimistically add user message to UI immediately
    const userMsg = { role: 'user', content, timestamp: new Date().toISOString() };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsResponding(true);
    requestInFlight.current = true;

    try {
      const payload = { message: content, category };
      if (activeChatId) payload.chatId = activeChatId;

      const res = await sendMessage(payload);
      const data = res?.data;

      if (data) {
        // Replace optimistic messages with the authoritative list from server
        setMessages(data.messages || [
          userMsg,
          { role: 'assistant', content: data.aiResponse, timestamp: new Date().toISOString() },
        ]);
        setActiveChatId(data.chatId);

        // Update sidebar — prepend if new, otherwise update lastMessage preview
        setChatHistory((prev) => {
          const exists = prev.find((c) => c._id === data.chatId);
          const updated = {
            _id:           data.chatId,
            title:         content.substring(0, 50) + (content.length > 50 ? '…' : ''),
            lastMessageAt: new Date().toISOString(),
            lastMessage:   data.aiResponse?.substring(0, 100) || '',
            messageCount:  (data.messages || []).length,
            category,
          };
          if (exists) return prev.map((c) => (c._id === data.chatId ? updated : c));
          return [updated, ...prev];
        });
      }
    } catch {
      // Remove the optimistic user message on failure so user can retry
      setMessages((prev) => prev.filter((m) => m !== userMsg));
      setInput(content); // restore input so user doesn't lose text
    } finally {
      setIsResponding(false);
      requestInFlight.current = false;
      inputRef.current?.focus();
    }
  };

  // ── Keyboard submit ───────────────────────────────────────────────────────
  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // ── Quick prompt click ────────────────────────────────────────────────────
  const handleQuickPrompt = (prompt) => {
    setInput(prompt);
    handleSend(prompt);
  };

  const hasMessages = messages.length > 0;

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="flex flex-col h-[calc(100vh-8rem)]">
      {/* ── Page header ──────────────────────────────────────────────────── */}
      <PageHeader
        title="AI Career Chatbot"
        subtitle="Ask anything about careers, skills, placements, or interviews"
        icon={MdSmartToy}
        gradient
      >
        <div className="flex items-center gap-2">
          <button
            onClick={handleNewChat}
            className="btn-secondary btn-sm flex items-center gap-1.5"
          >
            <MdAdd className="text-base" /> New Chat
          </button>
          <button
            onClick={() => setShowSidebar((v) => !v)}
            className="btn-secondary btn-sm flex items-center gap-1.5 relative"
          >
            <MdHistory className="text-base" />
            History
            {chatHistory.length > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                {chatHistory.length > 9 ? '9+' : chatHistory.length}
              </span>
            )}
          </button>
        </div>
      </PageHeader>

      {/* ── Main layout ──────────────────────────────────────────────────── */}
      <div className="flex flex-1 gap-4 min-h-0">

        {/* ── Sidebar — chat history ──────────────────────────────────────── */}
        <AnimatePresence>
          {showSidebar && (
            <motion.aside
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
              className="w-72 shrink-0 card flex flex-col overflow-hidden"
            >
              {/* Sidebar header */}
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100 dark:border-dark-700">
                <span className="text-sm font-semibold text-gray-800 dark:text-white">
                  Conversations
                </span>
                <button onClick={() => setShowSidebar(false)} className="btn-icon btn-ghost text-base">
                  <MdClose />
                </button>
              </div>

              {/* New chat button */}
              <div className="px-3 py-2 border-b border-gray-100 dark:border-dark-700">
                <button
                  onClick={handleNewChat}
                  className="btn-primary btn-sm w-full flex items-center justify-center gap-1.5"
                >
                  <MdAdd className="text-base" /> New Conversation
                </button>
              </div>

              {/* History list */}
              <div className="flex-1 overflow-y-auto p-2 space-y-1">
                {historyLoading ? (
                  <div className="flex justify-center py-8">
                    <Spinner size="sm" />
                  </div>
                ) : chatHistory.length === 0 ? (
                  <p className="text-xs text-gray-400 text-center py-8">
                    No conversations yet
                  </p>
                ) : (
                  chatHistory.map((chat) => (
                    <HistoryItem
                      key={chat._id}
                      chat={chat}
                      isActive={chat._id === activeChatId}
                      onSelect={handleSelectHistory}
                      onDelete={handleDeleteChat}
                    />
                  ))
                )}
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* ── Chat panel ─────────────────────────────────────────────────── */}
        <div className="flex-1 flex flex-col min-w-0 card overflow-hidden">

          {/* Chat toolbar — category selector */}
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-gray-100 dark:border-dark-700 shrink-0">
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500 dark:text-gray-400 font-medium">Topic:</span>
              {/* Custom category selector */}
              <div className="relative">
                <button
                  onClick={() => setShowCategory((v) => !v)}
                  className="flex items-center gap-1.5 text-xs font-medium text-primary-600 dark:text-primary-400 bg-primary-50 dark:bg-primary-900/20 px-3 py-1.5 rounded-lg hover:bg-primary-100 dark:hover:bg-primary-900/40 transition-colors"
                >
                  {CATEGORY_OPTIONS.find((c) => c.value === category)?.label || 'General'}
                  <MdExpandMore className={clsx('text-sm transition-transform', showCategory && 'rotate-180')} />
                </button>
                <AnimatePresence>
                  {showCategory && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -4 }}
                      transition={{ duration: 0.15 }}
                      className="absolute top-full left-0 mt-1 bg-white dark:bg-dark-800 border border-gray-200 dark:border-dark-600 rounded-xl shadow-lg z-20 min-w-[160px] overflow-hidden"
                    >
                      {CATEGORY_OPTIONS.map((opt) => (
                        <button
                          key={opt.value}
                          onClick={() => { setCategory(opt.value); setShowCategory(false); }}
                          className={clsx(
                            'w-full text-left px-3 py-2 text-xs hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors',
                            category === opt.value
                              ? 'text-primary-600 dark:text-primary-400 font-medium bg-primary-50 dark:bg-primary-900/10'
                              : 'text-gray-700 dark:text-gray-300'
                          )}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* AI indicator */}
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-xs text-gray-400">Gemini AI</span>
            </div>
          </div>

          {/* ── Messages area ───────────────────────────────────────────── */}
          <div
            className="flex-1 overflow-y-auto px-4 py-4 space-y-4"
            onClick={() => setShowCategory(false)}
          >
            {!hasMessages ? (
              /* Empty state — welcome screen */
              <div className="flex flex-col items-center justify-center h-full text-center px-4">
                <div className="relative mb-4">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center">
                    <MdSmartToy className="text-3xl text-white" />
                  </div>
                  <motion.div
                    className="absolute -top-1 -right-1 w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center"
                    animate={{ scale: [1, 1.2, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <MdAutoAwesome className="text-white text-xs" />
                  </motion.div>
                </div>
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">
                  Hi {user?.name?.split(' ')[0] || 'there'}! 👋
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 mb-6 max-w-xs">
                  I'm your AI Career Counselor. Ask me about career paths, skills,
                  placements, interviews, or anything career-related!
                </p>

                {/* Quick prompts */}
                <div className="w-full max-w-md">
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                    Quick Questions
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {QUICK_PROMPTS.map((prompt) => (
                      <button
                        key={prompt}
                        onClick={() => handleQuickPrompt(prompt)}
                        className="text-left text-xs px-3 py-2.5 rounded-xl border border-gray-200 dark:border-dark-600 hover:border-primary-300 hover:bg-primary-50 dark:hover:bg-primary-900/20 dark:hover:border-primary-700 text-gray-700 dark:text-gray-300 hover:text-primary-700 dark:hover:text-primary-300 transition-all"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              /* Message list */
              <>
                {messages.map((msg, idx) => (
                  <MessageBubble key={idx} message={msg} />
                ))}
                <AnimatePresence>
                  {isResponding && <TypingIndicator />}
                </AnimatePresence>
              </>
            )}
            {/* Scroll anchor */}
            <div ref={bottomRef} />
          </div>

          {/* ── Input area ──────────────────────────────────────────────── */}
          <div className="px-4 pb-4 pt-3 border-t border-gray-100 dark:border-dark-700 shrink-0">
            <div className={clsx(
              'flex items-end gap-2 rounded-2xl border transition-all duration-200 bg-white dark:bg-dark-800 px-4 py-3',
              isResponding
                ? 'border-gray-200 dark:border-dark-600 opacity-75'
                : 'border-gray-200 dark:border-dark-600 focus-within:border-primary-400 focus-within:ring-2 focus-within:ring-primary-100 dark:focus-within:ring-primary-900/30'
            )}>
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder={isResponding ? 'AI is responding…' : 'Ask anything about your career…'}
                disabled={isResponding}
                rows={1}
                className="flex-1 bg-transparent outline-none resize-none text-sm text-gray-800 dark:text-gray-200 placeholder-gray-400 dark:placeholder-gray-500 max-h-32 disabled:cursor-not-allowed"
                style={{ fieldSizing: 'content' }}
              />
              <button
                onClick={() => handleSend()}
                disabled={isResponding || !input.trim()}
                className={clsx(
                  'w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-all',
                  input.trim() && !isResponding
                    ? 'bg-primary-500 hover:bg-primary-600 text-white shadow-sm'
                    : 'bg-gray-100 dark:bg-dark-700 text-gray-400 cursor-not-allowed'
                )}
              >
                {isResponding
                  ? <Spinner size="xs" />
                  : <MdSend className="text-base" />
                }
              </button>
            </div>
            <p className="text-[10px] text-gray-400 text-center mt-2">
              Press <kbd className="px-1 py-0.5 bg-gray-100 dark:bg-dark-700 rounded text-[10px]">Enter</kbd> to send ·{' '}
              <kbd className="px-1 py-0.5 bg-gray-100 dark:bg-dark-700 rounded text-[10px]">Shift+Enter</kbd> for new line
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AIChatbot;
