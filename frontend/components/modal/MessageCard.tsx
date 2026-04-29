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

interface Props {
  msg:         Message;
  onReact:     () => void;
  accentColor: string;
}

export function MessageCard({ msg, onReact, accentColor }: Props) {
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
        className="rounded-2xl border border-[--mist] bg-[--paper] p-4 flex items-center gap-3"
      >
        <div className="w-1 self-stretch rounded-full flex-shrink-0" style={{ background: accentColor + '60' }} />
        <span className="text-xl">🔒</span>
        <div>
          <p className="text-sm text-[--forest]/70 font-medium">Time Capsule</p>
          <p className="text-xs text-[--forest]/40">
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
      className="rounded-2xl border border-[--mist] bg-[--paper] overflow-hidden"
    >
      <div className="flex">
        <div className="w-1 flex-shrink-0" style={{ background: accentColor }} />
        <div className="flex-1 p-4 space-y-3">
          {msg.is_featured === 1 && (
            <span className="inline-flex items-center gap-1 text-xs bg-amber-50 text-amber-700 px-2 py-0.5 rounded-full font-medium border border-amber-200">
              ⭐ Featured
            </span>
          )}
          <p className="text-[--forest] text-sm leading-relaxed">{msg.content}</p>
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs text-[--forest]/40">
              {msg.is_anonymous ? 'Anonymous 🌿' : (msg.sender_name || 'Unknown')}
              {' · '}
              {timeAgo(msg.created_at)}
            </p>
            <div className="flex items-center gap-1">
              {EMOJIS.map(emoji => (
                <button
                  key={emoji}
                  disabled={loading}
                  onClick={() => handleReact(emoji)}
                  className="text-xs px-2 py-1 rounded-full transition-all hover:scale-105"
                  style={
                    msg.my_reaction === emoji
                      ? { background: accentColor + '30', transform: 'scale(1.1)' }
                      : { background: 'var(--mist)' }
                  }
                >
                  {emoji}{reactionMap[emoji] ? ` ${reactionMap[emoji]}` : ''}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
