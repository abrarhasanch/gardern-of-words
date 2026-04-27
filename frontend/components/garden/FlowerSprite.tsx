'use client';
import { useMemo } from 'react';
import { hashNumber } from '@/lib/utils';

interface Props {
  color:        string;
  stage:        0 | 1 | 2 | 3;
  userId:       string;
  isSelected:   boolean;
  isHidden:     boolean;
  onClick:      () => void;
  label:        string;
  showLabel:    boolean;
  phaseOffset:  number;
}

const SHAPES = 6;

function FlowerSVG({ color, stage, shapeIdx }: { color: string; stage: number; shapeIdx: number }) {
  const petalCount = [5, 6, 7, 8][stage] ?? 5;
  const petalR     = [14, 17, 20, 23][stage] ?? 14;
  const cx = 50; const cy = 50;
  const stemH = [32, 38, 44, 50][stage] ?? 32;
  const scale  = [0.75, 0.85, 1, 1.15][stage] ?? 1;
  const center = stage >= 2 ? '#fff9c4' : '#fff';

  const petals = Array.from({ length: petalCount }, (_, i) => {
    const angle = (i / petalCount) * Math.PI * 2 - Math.PI / 2;
    const dist  = petalR * 0.9;
    const px    = cx + Math.cos(angle) * dist;
    const py    = cy + Math.sin(angle) * dist;
    return { px, py, angle };
  });

  // shape variations: round, elongated, teardrop, diamond
  const petalRx = [petalR * 0.55, petalR * 0.45, petalR * 0.5, petalR * 0.6][shapeIdx % 4];
  const petalRy = [petalR * 0.85, petalR * 1.1, petalR * 1.0, petalR * 0.75][shapeIdx % 4];

  return (
    <svg
      width={100} height={120 + stemH * 0.6}
      viewBox={`0 0 100 ${120 + stemH * 0.6}`}
      style={{ transform: `scale(${scale})`, transformOrigin: 'bottom center', overflow: 'visible' }}
    >
      {/* Stem */}
      <line
        x1={cx} y1={cy + stemH} x2={cx} y2={100 + stemH * 0.5}
        stroke="#4a7c59" strokeWidth="4" strokeLinecap="round"
      />
      {/* Leaf */}
      {stage >= 1 && (
        <ellipse cx={cx + 12} cy={cy + stemH * 0.55} rx="10" ry="5"
          fill="#5a9e3a" transform={`rotate(-30,${cx + 12},${cy + stemH * 0.55})`} />
      )}
      {/* Petals */}
      {petals.map(({ px, py, angle }, i) => (
        <ellipse
          key={i}
          cx={px} cy={py}
          rx={petalRx} ry={petalRy}
          fill={color}
          fillOpacity={0.92}
          transform={`rotate(${(angle * 180) / Math.PI + 90},${px},${py})`}
        />
      ))}
      {/* Second petal layer for stage 2+ */}
      {stage >= 2 && petals.map(({ px, py, angle }, i) => (
        <ellipse
          key={`b${i}`}
          cx={cx + Math.cos(angle + Math.PI / petalCount) * petalR * 0.6}
          cy={cy + Math.sin(angle + Math.PI / petalCount) * petalR * 0.6}
          rx={petalRx * 0.7} ry={petalRy * 0.7}
          fill={color}
          fillOpacity={0.7}
          transform={`rotate(${(angle * 180) / Math.PI + 90},${px},${py})`}
        />
      ))}
      {/* Center */}
      <circle cx={cx} cy={cy} r={petalR * 0.35} fill={center}
        style={stage >= 2 ? { filter: 'drop-shadow(0 0 4px #ffd700)' } : {}} />
    </svg>
  );
}

export function FlowerSprite({ color, stage, userId, isSelected, isHidden, onClick, label, showLabel, phaseOffset }: Props) {
  const shapeIdx = useMemo(() => hashNumber(userId) % SHAPES, [userId]);
  const delay    = `${phaseOffset.toFixed(2)}s`;

  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={label}
      onClick={(e) => { e.stopPropagation(); onClick(); }}
      onKeyDown={(e) => { if (e.key === 'Enter') onClick(); }}
      className="relative group"
      style={{ opacity: isHidden ? 0 : 1 }}
    >
      <div
        className={`transition-all duration-700 ease-in-out cursor-pointer
          ${!isSelected ? 'animate-sway flower-hover-glow' : 'flower-selected-glow'}
        `}
        style={{ animationDelay: delay }}
      >
        <FlowerSVG color={color} stage={stage} shapeIdx={shapeIdx} />
      </div>

      {showLabel && !isSelected && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-1 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20 whitespace-nowrap">
          <div className="bg-white/90 text-stone-800 text-xs px-3 py-1.5 rounded-lg shadow-md border border-stone-100 font-medium">
            {label}
          </div>
          <div className="w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-white/90 mx-auto" />
        </div>
      )}
    </div>
  );
}
