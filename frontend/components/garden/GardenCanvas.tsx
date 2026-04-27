'use client';
import { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { FlowerData, Theme } from '@/store/garden.store';
import { CloudsAnimation } from './CloudsAnimation';
import { FlowerSprite } from './FlowerSprite';
import { hashNumber } from '@/lib/utils';

const THEME_SKY: Record<Theme, { sky: string; skyEnd: string; ground: string; hill: string }> = {
  SPRING:  { sky: '#87ceeb', skyEnd: '#b8e4f9', ground: '#5a9e3a', hill: '#4a8a2e' },
  FANTASY: { sky: '#2d1b69', skyEnd: '#4a2d8a', ground: '#1a3a2a', hill: '#142d20' },
  NIGHT:   { sky: '#0a0a1a', skyEnd: '#1a1a3e', ground: '#1a2a1a', hill: '#101e10' },
  AUTUMN:  { sky: '#c2714f', skyEnd: '#e8956a', ground: '#8b5e3c', hill: '#7a4e2c' },
};

function getFlowerLayout(flowers: FlowerData[], viewH: number) {
  const SPACING = 180;
  const grassTop = viewH * 0.62;
  return flowers.map((f, i) => {
    const hashX  = (hashNumber(f.userId + 'x') % 80) - 40;
    const hashY  = (hashNumber(f.userId + 'y') % 60);
    return {
      x: i * SPACING + 80 + hashX,
      y: grassTop - 20 - hashY,
    };
  });
}

function growthStage(count: number): 0 | 1 | 2 | 3 {
  if (count >= 20) return 3;
  if (count >= 10) return 2;
  if (count >= 5)  return 1;
  return 0;
}

interface Props {
  flowers:        FlowerData[];
  theme:          Theme;
  onSelect:       (userId: string) => void;
  selectedUserId: string | null;
}

export function GardenCanvas({ flowers, theme, onSelect, selectedUserId }: Props) {
  const containerRef    = useRef<HTMLDivElement>(null);
  const [offset, setOffset]           = useState(0);
  const [scrollSpeed, setScrollSpeed] = useState(0);
  const [preZoomOffset, setPreZoomOffset] = useState(0);
  const isViewing = selectedUserId !== null;
  const cfg = THEME_SKY[theme];

  const viewW = typeof window !== 'undefined' ? window.innerWidth  : 1440;
  const viewH = typeof window !== 'undefined' ? window.innerHeight : 900;

  const positions = useMemo(() => getFlowerLayout(flowers, viewH), [flowers, viewH]);
  const canvasW   = useMemo(() => Math.max(flowers.length * 180 + 300, viewW * 1.5), [flowers.length, viewW]);
  const minOffset = -(canvasW - viewW);

  // Auto-scroll
  useEffect(() => {
    if (isViewing || scrollSpeed === 0) return;
    let raf: number;
    const tick = () => {
      setOffset(prev => Math.min(0, Math.max(minOffset, prev + scrollSpeed)));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [scrollSpeed, isViewing, minOffset]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (isViewing) { setScrollSpeed(0); return; }
    const edge = 200;
    const dist  = e.clientX;
    const distR = viewW - e.clientX;
    if (dist < edge)       setScrollSpeed( 8 * (1 - dist / edge));
    else if (distR < edge) setScrollSpeed(-8 * (1 - distR / edge));
    else                   setScrollSpeed(0);
  }, [isViewing, viewW]);

  const handleClick = useCallback((userId: string) => {
    setPreZoomOffset(offset);
    onSelect(userId);
  }, [offset, onSelect]);

  // Zoom: when viewing, stop scroll and freeze offset
  useEffect(() => {
    if (!isViewing) {
      setOffset(preZoomOffset);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isViewing]);

  const grassY = viewH * 0.62;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 overflow-hidden cursor-shovel select-none"
      onMouseMove={handleMouseMove}
      onMouseLeave={() => setScrollSpeed(0)}
    >
      {/* Sky gradient */}
      <div className="absolute inset-0" style={{
        background: `linear-gradient(to bottom, ${cfg.sky} 0%, ${cfg.skyEnd} 58%, ${cfg.hill} 62%, ${cfg.ground} 100%)`,
      }} />

      {/* SVG hills */}
      <svg
        className="absolute w-full pointer-events-none"
        style={{ top: grassY - 60, height: 80 }}
        viewBox={`0 0 ${viewW} 80`}
        preserveAspectRatio="none"
      >
        <path
          d={`M0 80 Q${viewW * 0.15} 10 ${viewW * 0.3} 45 Q${viewW * 0.45} 75 ${viewW * 0.6} 30 Q${viewW * 0.75} 0 ${viewW * 0.9} 40 Q${viewW} 60 ${viewW} 80 Z`}
          fill={cfg.hill}
        />
      </svg>

      {/* Clouds */}
      <CloudsAnimation />

      {/* Sun */}
      <div className="absolute top-8 left-16 z-[5] pointer-events-none">
        <svg width="80" height="80" viewBox="0 0 80 80">
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return (
              <line key={i} x1={40 + Math.cos(a) * 28} y1={40 + Math.sin(a) * 28}
                x2={40 + Math.cos(a) * 36} y2={40 + Math.sin(a) * 36}
                stroke={theme === 'NIGHT' ? '#60a5fa' : '#fde047'} strokeWidth="3" strokeLinecap="round" />
            );
          })}
          <circle cx="40" cy="40" r="22" fill={theme === 'NIGHT' ? '#1e3a5f' : '#fde047'} />
          <circle cx="40" cy="40" r="20" fill={theme === 'NIGHT' ? '#2563eb' : '#fbbf24'} />
        </svg>
      </div>

      {/* Scrollable flower layer */}
      <div className="absolute bottom-0 w-full" style={{ height: viewH * 0.4 }}>
        {flowers.map((flower, i) => {
          const pos   = positions[i];
          if (!pos) return null;
          const isSelected = flower.userId === selectedUserId;
          const isOther    = selectedUserId !== null && !isSelected;

          const style: React.CSSProperties = isViewing && isSelected
            ? {
                position: 'absolute',
                left: viewW / 2 - 50,
                top: -(viewH * 0.15),
                transform: 'translate(-50%, -50%) scale(2.5)',
                zIndex: 50,
                transition: 'all 0.7s cubic-bezier(0.34,1.2,0.64,1)',
              }
            : isViewing && isOther
            ? {
                position: 'absolute',
                left: pos.x + preZoomOffset,
                top: pos.y - grassY + viewH * 0.4,
                transform: 'translate(-50%, -50%) scale(0.5)',
                opacity: 0,
                zIndex: 10,
                transition: 'all 0.5s ease',
              }
            : {
                position: 'absolute',
                left: pos.x + offset,
                top: pos.y - grassY + viewH * 0.4,
                transform: 'translate(-50%, -50%)',
                zIndex: 10,
                transition: isViewing ? 'none' : undefined,
              };

          return (
            <div key={flower.userId} style={style}>
              <FlowerSprite
                color={flower.flowerColor}
                stage={growthStage(flower.messageCount)}
                userId={flower.userId}
                isSelected={isSelected}
                isHidden={false}
                onClick={() => handleClick(flower.userId)}
                label={flower.name}
                showLabel={!isViewing}
                phaseOffset={(hashNumber(flower.userId) % 20) * 0.15}
              />
            </div>
          );
        })}
      </div>

      {/* Edge scroll hint arrows */}
      {!isViewing && (
        <>
          <div className="absolute left-0 top-1/2 -translate-y-1/2 z-20 opacity-30 pointer-events-none text-white text-2xl pl-2">‹</div>
          <div className="absolute right-0 top-1/2 -translate-y-1/2 z-20 opacity-30 pointer-events-none text-white text-2xl pr-2">›</div>
        </>
      )}
    </div>
  );
}
