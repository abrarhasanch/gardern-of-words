'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '@/store/auth.store';
import { useGardenStore, Theme } from '@/store/garden.store';

const THEME_ACCENT: Record<Theme, string> = {
  SPRING:  '#e879a3',
  FANTASY: '#a78bfa',
  NIGHT:   '#60a5fa',
  AUTUMN:  '#f97316',
};

const THEME_ICON: Record<Theme, string> = {
  SPRING:  '🌸',
  FANTASY: '✨',
  NIGHT:   '🌙',
  AUTUMN:  '🍂',
};

interface Props {
  sectionName: string;
  memberCount: number;
  theme:       Theme;
  onSearch:    (q: string) => void;
}

export function GardenHUD({ sectionName, memberCount, theme, onSearch }: Props) {
  const router      = useRouter();
  const logout      = useAuthStore(s => s.logout);
  const user        = useAuthStore(s => s.user);
  const viewMode    = useGardenStore(s => s.viewMode);
  const setViewMode = useGardenStore(s => s.setViewMode);
  const [q, setQ]   = useState('');
  const [sound, setSound] = useState(false);
  const accent = THEME_ACCENT[theme];

  const handleLogout = () => { logout(); router.push('/login'); };
  const handleSearch = (v: string) => { setQ(v); onSearch(v); };
  const toggleView   = () => setViewMode(viewMode === '2d' ? '3d' : '2d');

  return (
    <>
      {/* Top-left: section info */}
      <div className="absolute top-4 left-4 z-30 bg-white/80 backdrop-blur-sm rounded-2xl px-4 py-2.5 shadow-sm border border-white/60">
        <p className="font-semibold text-[--forest] text-sm">
          {THEME_ICON[theme]} {sectionName}
        </p>
        <p className="text-xs text-[--forest]/50">{memberCount} members</p>
      </div>

      {/* Top-center: search */}
      <div className="absolute top-4 left-1/2 -translate-x-1/2 z-30">
        <input
          value={q}
          onChange={e => handleSearch(e.target.value)}
          placeholder="Search flowers..."
          className="bg-white/80 backdrop-blur-sm rounded-full px-4 py-2.5 text-sm outline-none shadow-sm border border-white/60 w-48 focus:w-64 transition-all text-[--forest] placeholder:text-[--forest]/40"
          style={{ '--tw-ring-color': accent } as React.CSSProperties}
        />
      </div>

      {/* Top-right: user avatar + logout */}
      <div className="absolute top-4 right-4 z-30 flex items-center gap-2">
        <div className="bg-white/80 backdrop-blur-sm rounded-full flex items-center gap-2 px-3 py-2 shadow-sm border border-white/60">
          <div
            className="w-5 h-5 rounded-full flex-shrink-0"
            style={{ background: user?.flowerColor ?? '#e879a3' }}
          />
          <span className="text-xs text-[--forest] font-medium">{user?.name}</span>
        </div>
        <button
          onClick={handleLogout}
          className="bg-white/80 backdrop-blur-sm rounded-full px-3 py-2 text-xs text-[--forest]/60 hover:text-[--forest] shadow-sm border border-white/60 transition-colors"
        >
          Logout
        </button>
      </div>

      {/* Bottom-left: sound */}
      <button
        onClick={() => setSound(s => !s)}
        className="absolute bottom-6 left-4 z-30 bg-white/80 backdrop-blur-sm rounded-full p-3 shadow-sm border border-white/60 text-lg transition-opacity hover:opacity-80"
        title="Toggle ambient sound"
      >
        {sound ? '🎵' : '🔇'}
      </button>

      {/* Bottom-right: 3D/2D toggle */}
      <button
        onClick={toggleView}
        className="absolute bottom-6 right-4 z-30 bg-white/80 backdrop-blur-sm rounded-full px-4 py-2.5 shadow-sm border border-white/60 text-xs font-semibold text-[--forest]/70 hover:text-[--forest] transition-all flex items-center gap-1.5 btn-pulse"
      >
        <span>{viewMode === '2d' ? '⬡' : '◻'}</span>
        <span>{viewMode === '2d' ? 'View in 3D' : 'Back to 2D'}</span>
      </button>
    </>
  );
}
