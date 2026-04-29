'use client';
import { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { FlowerData, Theme } from '@/store/garden.store';
import { CloudsAnimation } from './CloudsAnimation';
import { FlowerSprite } from './FlowerSprite';
import { hashNumber } from '@/lib/utils';

const THEME_SKY: Record<Theme, { sky: string; skyEnd: string; ground: string; hill: string; hill2: string }> = {
  SPRING:  { sky: '#6ab8e0', skyEnd: '#b8e4f9', ground: '#5a9e3a', hill: '#4a8a2e', hill2: '#3d7524' },
  FANTASY: { sky: '#1e0f52', skyEnd: '#3a2070', ground: '#1a3a2a', hill: '#122a1e', hill2: '#0d2018' },
  NIGHT:   { sky: '#04040e', skyEnd: '#0d0d28', ground: '#1a2a1a', hill: '#0f1f0f', hill2: '#0a160a' },
  AUTUMN:  { sky: '#b85e3a', skyEnd: '#e8856a', ground: '#8b5e3c', hill: '#7a4e2c', hill2: '#6a3e1c' },
};

function getFlowerLayout(flowers: FlowerData[], viewH: number) {
  const SPACING = 180;
  const grassTop = viewH * 0.62;
  return flowers.map((f, i) => {
    const hashX = (hashNumber(f.userId + 'x') % 80) - 40;
    const hashY = (hashNumber(f.userId + 'y') % 60);
    return { x: i * SPACING + 80 + hashX, y: grassTop - 20 - hashY };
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
  const containerRef  = useRef<HTMLDivElement>(null);
  const sunHoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [offset, setOffset]             = useState(0);
  const [scrollSpeed, setScrollSpeed]   = useState(0);
  const [preZoomOffset, setPreZoomOffset] = useState(0);
  const [sunBlinking, setSunBlinking]   = useState(false);

  const isViewing = selectedUserId !== null;
  const cfg = THEME_SKY[theme];

  const viewW = typeof window !== 'undefined' ? window.innerWidth  : 1440;
  const viewH = typeof window !== 'undefined' ? window.innerHeight : 900;

  const positions = useMemo(() => getFlowerLayout(flowers, viewH), [flowers, viewH]);
  const canvasW   = useMemo(() => Math.max(flowers.length * 180 + 300, viewW * 1.5), [flowers.length, viewW]);
  const minOffset = -(canvasW - viewW);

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
    const edge  = 200;
    const distL = e.clientX;
    const distR = viewW - e.clientX;
    if (distL < edge)      setScrollSpeed( 8 * (1 - distL / edge));
    else if (distR < edge) setScrollSpeed(-8 * (1 - distR / edge));
    else                   setScrollSpeed(0);
  }, [isViewing, viewW]);

  const handleClick = useCallback((userId: string) => {
    setPreZoomOffset(offset);
    onSelect(userId);
  }, [offset, onSelect]);

  useEffect(() => {
    if (!isViewing) setOffset(preZoomOffset);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isViewing]);

  useEffect(() => {
    return () => {
      if (sunHoverTimer.current) clearTimeout(sunHoverTimer.current);
    };
  }, []);

  const handleSunMouseEnter = () => {
    sunHoverTimer.current = setTimeout(() => setSunBlinking(true), 2000);
  };
  const handleSunMouseLeave = () => {
    if (sunHoverTimer.current) clearTimeout(sunHoverTimer.current);
    setSunBlinking(false);
  };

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
        background: `linear-gradient(to bottom, ${cfg.sky} 0%, ${cfg.skyEnd} 56%, ${cfg.hill} 62%, ${cfg.ground} 100%)`,
      }} />

      {/* Background hill */}
      <svg className="absolute w-full pointer-events-none" style={{ top: grassY - 80, height: 100 }}
        viewBox={`0 0 ${viewW} 100`} preserveAspectRatio="none">
        <path
          d={`M0 100 Q${viewW*0.12} 20 ${viewW*0.25} 55 Q${viewW*0.38} 85 ${viewW*0.5} 35 Q${viewW*0.62} 5 ${viewW*0.75} 45 Q${viewW*0.88} 75 ${viewW} 100 Z`}
          fill={cfg.hill2}
        />
      </svg>

      {/* Foreground hill */}
      <svg className="absolute w-full pointer-events-none" style={{ top: grassY - 55, height: 75 }}
        viewBox={`0 0 ${viewW} 80`} preserveAspectRatio="none">
        <path
          d={`M0 80 Q${viewW*0.15} 10 ${viewW*0.3} 45 Q${viewW*0.45} 75 ${viewW*0.6} 30 Q${viewW*0.75} 0 ${viewW*0.9} 40 Q${viewW} 60 ${viewW} 80 Z`}
          fill={cfg.hill}
        />
      </svg>

      <CloudsAnimation />

      {/* Sun with easter egg */}
      <div
        className={`absolute top-8 left-16 z-[5] cursor-pointer ${sunBlinking ? 'sun-blink' : ''}`}
        onMouseEnter={handleSunMouseEnter}
        onMouseLeave={handleSunMouseLeave}
      >
        <svg width="80" height="80" viewBox="0 0 80 80">
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2;
            return (
              <line key={i}
                x1={40 + Math.cos(a) * 28} y1={40 + Math.sin(a) * 28}
                x2={40 + Math.cos(a) * 36} y2={40 + Math.sin(a) * 36}
                stroke={theme === 'NIGHT' ? '#60a5fa' : '#fde047'} strokeWidth="3" strokeLinecap="round"
              />
            );
          })}
          <circle cx="40" cy="40" r="22" fill={theme === 'NIGHT' ? '#1e3a5f' : '#fde047'} />
          <circle cx="40" cy="40" r="20" fill={theme === 'NIGHT' ? '#2563eb' : '#fbbf24'} />
        </svg>
      </div>

      {/* Scrollable flower layer */}
      <div className="absolute bottom-0 w-full" style={{ height: viewH * 0.4 }}>
        {flowers.map((flower, i) => {
          const pos       = positions[i];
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

      {/* Edge scroll chevrons */}
      {!isViewing && (
        <>
          <div className="absolute left-3 top-1/2 -translate-y-1/2 z-20 pointer-events-none">
            <svg width="24" height="48" viewBox="0 0 24 48">
              <path d="M16 4 L4 24 L16 44" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.35"/>
            </svg>
          </div>
          <div className="absolute right-3 top-1/2 -translate-y-1/2 z-20 pointer-events-none">
            <svg width="24" height="48" viewBox="0 0 24 48">
              <path d="M8 4 L20 24 L8 44" stroke="white" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" fill="none" opacity="0.35"/>
            </svg>
          </div>
        </>
      )}
    </div>
  );
}
