'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useSWR from 'swr';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { FlowerData } from '@/store/garden.store';
import { MessageCard } from './MessageCard';
import { Button } from '@/components/ui/Button';

interface Props {
  flower:   FlowerData | null;
  onClose:  () => void;
}

const fetcher = (url: string) => api.get(url).then(r => r.data.data);

export function FlowerModal({ flower, onClose }: Props) {
  const user = useAuthStore(s => s.user);
  const [tab, setTab]           = useState<'messages' | 'write'>('messages');
  const [content, setContent]   = useState('');
  const [anon, setAnon]         = useState(false);
  const [capsule, setCapsule]   = useState('');
  const [sending, setSending]   = useState(false);

  const { data: messages, mutate } = useSWR(
    flower ? `/api/messages/${flower.userId}` : null,
    fetcher,
    { revalidateOnFocus: false }
  );

  useEffect(() => { setTab('messages'); setContent(''); }, [flower]);

  const handleSend = useCallback(async () => {
    if (!flower || !content.trim()) return;
    setSending(true);
    try {
      await api.post('/api/messages', {
        receiverId:          flower.userId,
        content:             content.trim(),
        isAnonymous:         anon,
        timeCapsuleUnlockAt: capsule || undefined,
      });
      toast.success('Message sent!');
      setContent('');
      setCapsule('');
      mutate();
      setTab('messages');
    } catch {
      toast.error('Failed to send message');
    } finally {
      setSending(false);
    }
  }, [flower, content, anon, capsule, mutate]);

  const isOwn = user?.id === flower?.userId;

  return (
    <AnimatePresence>
      {flower && (
        <>
          <motion.div
            className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="fixed right-0 top-0 h-full w-full max-w-md bg-[#fdf8f0] z-50 shadow-2xl flex flex-col overflow-hidden sm:rounded-l-3xl"
            initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 260 }}
          >
            {/* Header */}
            <div className="p-6 border-b border-stone-100 flex items-center gap-4">
              <div
                className="w-12 h-12 rounded-full flex-shrink-0 shadow-inner"
                style={{ background: flower.flowerColor }}
              />
              <div className="flex-1 min-w-0">
                <h2 className="font-semibold text-stone-900 text-lg truncate">{flower.name}</h2>
                <p className="text-xs text-stone-400">
                  {flower.messageCount} messages · Joined {new Date(flower.joinedAt).toLocaleDateString()}
                </p>
                {flower.badges.length > 0 && (
                  <div className="flex gap-1 mt-1 flex-wrap">
                    {flower.badges.map(b => (
                      <span key={b} className="text-xs bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full">
                        {b === 'MOST_LOVED' ? '🌸 Most Loved'
                          : b === 'FEATURED' ? '⭐ Featured'
                          : b === 'NEW_BLOOM' ? '🌱 New Bloom'
                          : '💬 Storyteller'}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <button onClick={onClose} className="text-stone-400 hover:text-stone-600 text-xl p-1">✕</button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-stone-100">
              {(['messages', 'write'] as const).map(t => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`flex-1 py-3 text-sm font-medium transition-colors ${
                    tab === t ? 'text-[--accent] border-b-2 border-[--accent]' : 'text-stone-500'
                  }`}
                >
                  {t === 'messages' ? 'Messages' : 'Write'}
                </button>
              ))}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {tab === 'messages' ? (
                messages?.length > 0
                  ? messages.map((m: Parameters<typeof MessageCard>[0]['msg']) => (
                      <MessageCard key={m.id} msg={m} onReact={() => mutate()} />
                    ))
                  : (
                    <div className="flex flex-col items-center gap-4 mt-16 text-stone-400">
                      <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
                        <circle cx="32" cy="32" r="30" stroke="currentColor" strokeWidth="2" strokeDasharray="4 4"/>
                        <path d="M20 32c0-6.627 5.373-12 12-12s12 5.373 12 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
                        <circle cx="26" cy="34" r="2" fill="currentColor"/>
                        <circle cx="38" cy="34" r="2" fill="currentColor"/>
                      </svg>
                      <p className="text-sm">No messages yet. Be the first!</p>
                    </div>
                  )
              ) : (
                <div className="space-y-4">
                  {isOwn && (
                    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 text-xs text-amber-700">
                      You are writing to yourself. That is okay too. 🌱
                    </div>
                  )}
                  <textarea
                    value={content}
                    onChange={e => setContent(e.target.value.slice(0, 300))}
                    placeholder={`Leave a memory for ${flower.name}...`}
                    className="w-full h-36 rounded-2xl border border-stone-200 bg-white p-4 text-sm resize-none outline-none focus:ring-2 focus:ring-[--accent]/40"
                  />
                  <p className="text-xs text-stone-400 text-right">{content.length}/300</p>

                  <label className="flex items-center gap-2 text-sm text-stone-600 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={anon}
                      onChange={e => setAnon(e.target.checked)}
                      className="rounded"
                    />
                    Send anonymously 🌿
                  </label>

                  <div className="space-y-1">
                    <label className="text-xs text-stone-500">Reveal on... (optional time capsule)</label>
                    <input
                      type="datetime-local"
                      value={capsule}
                      onChange={e => setCapsule(e.target.value)}
                      className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[--accent]/40"
                    />
                  </div>

                  <Button
                    onClick={handleSend}
                    disabled={!content.trim() || sending}
                    className="w-full"
                  >
                    {sending ? 'Sending...' : 'Send Message'}
                  </Button>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
