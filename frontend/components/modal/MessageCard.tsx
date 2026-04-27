'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { timeAgo } from '@/lib/utils';

interface Reaction { emoji: string; count: number }

interface Message {
  id:                     string;
  content:                string;
  is_anonymous:           number;
  is_featured:            number;
  time_capsule_unlock_at: string | null;
  created_at:             string;
  sender_name:            string | null;
  reactions:              Reaction[] | null;
  my_reaction:            string | null;
}

const EMOJIS = ['❤️', '🌟', '🎉'];

export function MessageCard({ msg, onReact }: { msg: Message; onReact: () => void }) {
  const [loading, setLoading] = useState(false);
  const isLocked = msg.time_capsule_unlock_at && new Date(msg.time_capsule_unlock_at) > new Date();

  const handleReact = async (emoji: string) => {
    setLoading(true);
    try {
      await api.post(`/api/reactions/${msg.id}`, { emoji });
      onReact();
    } catch {
      toast.error('Could not save reaction');
    } finally {
      setLoading(false);
    }
  };

  if (isLocked) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-stone-200 bg-stone-50 p-4 flex items-center gap-3"
      >
        <span className="text-2xl">🔒</span>
        <div>
          <p className="text-sm text-stone-500 font-medium">Time Capsule</p>
          <p className="text-xs text-stone-400">
            Unlocks {new Date(msg.time_capsule_unlock_at!).toLocaleDateString()}
          </p>
        </div>
      </motion.div>
    );
  }

  const reactionMap = Object.fromEntries(
    (msg.reactions || []).map(r => [r.emoji, r.count])
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
      className="rounded-2xl border border-stone-100 bg-white p-4 shadow-sm space-y-3"
    >
      {msg.is_featured === 1 && (
        <span className="inline-flex items-center gap-1 text-xs bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full font-medium">
          ⭐ Featured
        </span>
      )}
      <p className="text-stone-800 text-sm leading-relaxed">{msg.content}</p>
      <div className="flex items-center justify-between">
        <p className="text-xs text-stone-400">
          {msg.is_anonymous ? 'Anonymous 🌿' : (msg.sender_name || 'Unknown')} · {timeAgo(msg.created_at)}
        </p>
        <div className="flex items-center gap-1">
          {EMOJIS.map(emoji => (
            <button
              key={emoji}
              disabled={loading}
              onClick={() => handleReact(emoji)}
              className={`text-xs px-2 py-1 rounded-full transition-all ${
                msg.my_reaction === emoji
                  ? 'bg-[--accent]/20 scale-110'
                  : 'bg-stone-100 hover:bg-stone-200'
              }`}
            >
              {emoji} {reactionMap[emoji] || ''}
            </button>
          ))}
        </div>
      </div>
    </motion.div>
  );
}
