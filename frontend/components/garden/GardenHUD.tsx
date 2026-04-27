'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { Theme } from '@/store/garden.store';

const THEME_ACCENT: Record<Theme, string> = {
  SPRING:  '#e879a3',
  FANTASY: '#a78bfa',
  NIGHT:   '#60a5fa',
  AUTUMN:  '#f97316',
};

interface Props {
  sectionName:  string;
  memberCount:  number;
  theme:        Theme;
  onSearch:     (q: string) => void;
}

export function GardenHUD({ sectionName, memberCount, theme, onSearch }: Props) {
  const router   = useRouter();
  const logout   = useAuthStore(s => s.logout);
  const user     = useAuthStore(s => s.user);
  const [q, setQ] = useState('');
  const [sound, setSound] = useState(false);
  const accent   = THEME_ACCENT[theme];

  const handleLogout = () => { logout(); router.push('/login'); };

  const handleSearch = (v: string) => { setQ(v); onSearch(v); };

  return (
    <>
      {/* Top-left: section info */}
      <div className="absolute top-4 left-4 z-10 bg-white/80 backdrop-blur-sm rounded-2xl px-4 py-2 shadow-sm border border-white/60">
        <p className="font-semibold text-stone-800 text-sm">{sectionName}</p>
        <p className="text-xs text-stone-500">{memberCount} members</p>
      </div>

      {/* Top-center: search */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10">
        <input
          value={q}
          onChange={e => handleSearch(e.target.value)}
          placeholder="Search flowers..."
          className="bg-white/80 backdrop-blur-sm rounded-full px-4 py-2 text-sm outline-none shadow-sm border border-white/60 w-48 focus:w-64 transition-all"
          style={{ '--tw-ring-color': accent } as React.CSSProperties}
        />
      </div>

      {/* Top-right: user + logout */}
      <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
        <div className="bg-white/80 backdrop-blur-sm rounded-full px-3 py-2 text-xs text-stone-700 shadow-sm border border-white/60">
          {user?.name}
        </div>
        <button
          onClick={handleLogout}
          className="bg-white/80 backdrop-blur-sm rounded-full px-3 py-2 text-xs text-stone-500 hover:text-stone-800 shadow-sm border border-white/60"
        >
          Logout
        </button>
      </div>

      {/* Bottom-left: ambient sound */}
      <button
        onClick={() => setSound(s => !s)}
        className="absolute bottom-6 left-4 z-10 bg-white/80 backdrop-blur-sm rounded-full p-3 shadow-sm border border-white/60 text-lg"
        title="Toggle ambient sound"
      >
        {sound ? '🎵' : '🔇'}
      </button>
    </>
  );
}
