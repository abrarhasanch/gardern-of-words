'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import useSWR from 'swr';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { FlowerData } from '@/store/garden.store';
import { MessageCard } from './MessageCard';
import { FlowerSprite } from '@/components/garden/FlowerSprite';
import { hashNumber } from '@/lib/utils';

interface Props {
  flower:  FlowerData | null;
  onClose: () => void;
}

const fetcher = (url: string) => api.get(url).then(r => r.data.data);

const BADGE_STYLE: Record<string, { bg: string; text: string; label: string }> = {
  MOST_LOVED:  { bg: 'bg-[--rose]/10',   text: 'text-[--rose]',   label: '🌸 Most Loved' },
  FEATURED:    { bg: 'bg-amber-50',       text: 'text-amber-700',  label: '⭐ Featured' },
  NEW_BLOOM:   { bg: 'bg-[--sage]/10',   text: 'text-[--sage]',   label: '🌱 New Bloom' },
  STORYTELLER: { bg: 'bg-[--forest]/10', text: 'text-[--forest]', label: '💬 Storyteller' },
};

function growthStage(count: number): 0 | 1 | 2 | 3 {
  if (count >= 20) return 3;
  if (count >= 10) return 2;
  if (count >= 5)  return 1;
  return 0;
}

interface MessageShape {
  id:                     string;
  content:                string;
  is_anonymous:           number;
  is_featured:            number;
  time_capsule_unlock_at: string | null;
  created_at:             string;
  sender_name:            string | null;
  reactions:              { emoji: string; count: number }[] | null;
  my_reaction:            string | null;
}

export function FlowerModal({ flower, onClose }: Props) {
  const user = useAuthStore(s => s.user);
  const [tab, setTab]             = useState<'messages' | 'write'>('messages');
  const [content, setContent]     = useState('');
  const [anon, setAnon]           = useState(false);
  const [capsule, setCapsule]     = useState('');
  const [capsuleOpen, setCapsuleOpen] = useState(false);
  const [sending, setSending]     = useState(false);

  const { data: messages, mutate } = useSWR(
    flower ? `/api/messages/${flower.userId}` : null,
    fetcher,
    { revalidateOnFocus: false }
  );

  useEffect(() => {
    setTab('messages');
    setContent('');
    setAnon(false);
    setCapsule('');
    setCapsuleOpen(false);
  }, [flower]);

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
      setCapsuleOpen(false);
      mutate();
      setTab('messages');
    } catch {
      toast.error('Failed to send message');
    } finally {
      setSending(false);
    }
  }, [flower, content, anon, capsule, mutate]);

  const isOwn       = user?.id === flower?.userId;
  const stage       = flower ? growthStage(flower.messageCount) : 0;
  const shapeIdx    = flower ? hashNumber(flower.userId) % 6 : 0;
  const accentColor = flower?.flowerColor ?? '#c85a6e';

  return (
    <AnimatePresence>
      {flower && (
        <>
          <motion.div
            className="fixed inset-0 bg-black/25 backdrop-blur-[2px] z-40"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="fixed right-0 top-0 h-full w-full max-w-[420px] bg-[--cream] z-50 shadow-2xl flex flex-col overflow-hidden sm:rounded-l-3xl"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 260 }}
          >
            {/* Header */}
            <div
              className="p-5 border-b border-[--mist] flex items-center gap-3"
              style={{ background: accentColor + '18' }}
            >
              <div style={{ transform: 'scale(0.55)', transformOrigin: 'center bottom', height: 72, width: 72, flexShrink: 0 }}>
                <FlowerSprite
                  color={accentColor}
                  stage={stage}
                  userId={flower.userId}
                  isSelected={false}
                  isHidden={false}
                  onClick={() => {}}
                  label=""
                  showLabel={false}
                  phaseOffset={shapeIdx * 0.5}
                />
              </div>

              <div className="flex-1 min-w-0">
                <h2 className="font-[family-name:var(--font-playfair)] font-semibold text-[--forest] text-xl truncate">
                  {flower.name}
                </h2>
                <p className="text-xs text-[--forest]/45 mt-0.5">
                  {flower.messageCount} messages · Joined {new Date(flower.joinedAt).toLocaleDateString()}
                </p>
                {flower.badges.length > 0 && (
                  <div className="flex gap-1 mt-2 flex-wrap">
                    {flower.badges.map(b => {
                      const s = BADGE_STYLE[b];
                      if (!s) return null;
                      return (
                        <span key={b} className={`text-xs ${s.bg} ${s.text} px-2 py-0.5 rounded-full font-medium`}>
                          {s.label}
                        </span>
                      );
                    })}
                  </div>
                )}
              </div>

              <button
                onClick={onClose}
                className="text-[--forest]/40 hover:text-[--forest] text-lg p-1 flex-shrink-0 transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-[--mist]">
              {(['messages', 'write'] as const).map(t => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className="flex-1 py-3 text-sm font-medium transition-colors"
                  style={
                    tab === t
                      ? { color: accentColor, borderBottom: `2px solid ${accentColor}` }
                      : { color: 'var(--forest)', opacity: 0.45 }
                  }
                >
                  {t === 'messages' ? 'Messages' : 'Leave a note'}
                </button>
              ))}
            </div>

            {/* Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {tab === 'messages' ? (
                Array.isArray(messages) && messages.length > 0
                  ? (messages as MessageShape[]).map(m => (
                      <MessageCard key={m.id} msg={m} onReact={() => mutate()} accentColor={accentColor} />
                    ))
                  : (
                    <div className="flex flex-col items-center gap-4 mt-16 text-[--forest]/30">
                      <svg width="64" height="64" viewBox="0 0 64 64" fill="none">
                        <line x1="32" y1="56" x2="32" y2="30" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"/>
                        <ellipse cx="22" cy="36" rx="12" ry="6" fill="currentColor" fillOpacity="0.3" transform="rotate(-30 22 36)"/>
                        <ellipse cx="42" cy="38" rx="11" ry="5" fill="currentColor" fillOpacity="0.3" transform="rotate(25 42 38)"/>
                        <circle cx="32" cy="27" r="5" fill="currentColor" fillOpacity="0.5"/>
                      </svg>
                      <p className="text-sm text-center">No messages yet.<br/>Be the first to leave a note.</p>
                    </div>
                  )
              ) : (
                <div className="space-y-4">
                  {isOwn && (
                    <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3 text-xs text-amber-700">
                      Writing to yourself 🌱 — that&apos;s okay too.
                    </div>
                  )}

                  <div className="relative">
                    <textarea
                      value={content}
                      onChange={e => setContent(e.target.value.slice(0, 300))}
                      placeholder={`Leave a memory for ${flower.name}...`}
                      className="w-full h-44 rounded-2xl border border-[--mist] bg-[--paper] p-4 text-sm resize-none outline-none text-[--forest] placeholder:text-[--forest]/30"
                      onFocus={e => { e.target.style.borderColor = accentColor; }}
                      onBlur={e => { e.target.style.borderColor = 'var(--mist)'; }}
                    />
                    <p className={`text-xs absolute bottom-3 right-3 ${content.length >= 280 ? 'text-[--rose]' : 'text-[--forest]/30'}`}>
                      {content.length}/300
                    </p>
                  </div>

                  {/* Anonymous toggle */}
                  <label className="flex items-center justify-between cursor-pointer select-none">
                    <span className="text-sm text-[--forest]/70">Send anonymously 🌿</span>
                    <div
                      className="relative w-10 h-5 rounded-full transition-colors cursor-pointer"
                      style={{ background: anon ? accentColor : 'var(--mist)' }}
                      onClick={() => setAnon(a => !a)}
                    >
                      <div
                        className="absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform"
                        style={{ transform: anon ? 'translateX(22px)' : 'translateX(2px)' }}
                      />
                    </div>
                  </label>

                  {/* Time capsule collapsible */}
                  <div>
                    <button
                      type="button"
                      onClick={() => setCapsuleOpen(o => !o)}
                      className="text-xs text-[--forest]/50 hover:text-[--forest] flex items-center gap-1.5 transition-colors"
                    >
                      🔒 {capsuleOpen ? 'Hide time capsule' : 'Make it a time capsule'}
                    </button>
                    {capsuleOpen && (
                      <input
                        type="datetime-local"
                        value={capsule}
                        onChange={e => setCapsule(e.target.value)}
                        className="mt-2 w-full rounded-xl border border-[--mist] bg-[--paper] px-3 py-2 text-sm outline-none text-[--forest]"
                      />
                    )}
                  </div>

                  <button
                    onClick={handleSend}
                    disabled={!content.trim() || sending}
                    className="w-full py-3 rounded-full font-semibold text-white text-sm transition-opacity disabled:opacity-40 disabled:cursor-not-allowed"
                    style={{ background: accentColor }}
                  >
                    {sending ? 'Sending...' : 'Send Message'}
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
