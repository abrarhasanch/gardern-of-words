'use client';
import { useEffect, useCallback, useMemo, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import useSWR from 'swr';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { useGardenStore, FlowerData } from '@/store/garden.store';
import { GardenCanvas } from '@/components/garden/GardenCanvas';
import { GardenScene } from '@/components/garden/GardenScene';
import { GardenHUD } from '@/components/garden/GardenHUD';
import { FlowerModal } from '@/components/modal/FlowerModal';

const fetcher = (url: string) => api.get(url).then(r => r.data.data);

export default function GardenPage() {
  const params    = useParams();
  const router    = useRouter();
  const sectionId = params['sectionId'] as string;

  const user    = useAuthStore(s => s.user);
  const hydrate = useAuthStore(s => s.hydrate);

  const { flowers, sectionName, theme, setGarden, selectedUser, selectUser, viewMode } = useGardenStore();
  const [search, setSearch] = useState('');

  useEffect(() => { hydrate(); }, [hydrate]);

  useEffect(() => {
    if (!user && typeof window !== 'undefined') {
      if (!localStorage.getItem('gow_user')) router.push('/login');
    }
  }, [user, router]);

  const { data, isLoading } = useSWR(
    user ? `/api/garden/${sectionId}` : null,
    fetcher,
    { refreshInterval: 30000 }
  );

  useEffect(() => {
    if (data) setGarden(data as { flowers: FlowerData[]; section: { name: string; theme: 'SPRING' | 'FANTASY' | 'NIGHT' | 'AUTUMN' } | null });
  }, [data, setGarden]);

  const visibleFlowers = useMemo(
    () => search.trim()
      ? flowers.filter(f => f.name.toLowerCase().includes(search.toLowerCase()))
      : flowers,
    [flowers, search]
  );

  const selectedFlower = useMemo(
    () => flowers.find(f => f.userId === selectedUser) ?? null,
    [flowers, selectedUser]
  );

  const handleSelect = useCallback((userId: string) => selectUser(userId), [selectUser]);
  const handleClose  = useCallback(() => selectUser(null), [selectUser]);

  if (!user) return null;

  if (isLoading) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-[--forest] flex-col gap-4">
        <svg className="animate-spin w-12 h-12" viewBox="0 0 50 50">
          <circle cx="25" cy="25" r="20" fill="none" stroke="#c85a6e" strokeWidth="4" strokeDasharray="80 20" />
        </svg>
        <p className="font-[family-name:var(--font-playfair)] text-[--cream]/60 text-base">Growing your garden...</p>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 overflow-hidden">
      {viewMode === '2d' ? (
        <GardenCanvas
          flowers={visibleFlowers}
          theme={theme}
          onSelect={handleSelect}
          selectedUserId={selectedUser}
        />
      ) : (
        <GardenScene
          flowers={visibleFlowers}
          theme={theme}
          onSelect={handleSelect}
          selectedUserId={selectedUser}
        />
      )}

      <GardenHUD
        sectionName={sectionName}
        memberCount={flowers.length}
        theme={theme}
        onSearch={setSearch}
      />

      <FlowerModal flower={selectedFlower} onClose={handleClose} />
    </div>
  );
}
