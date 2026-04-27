'use client';
import { FlowerData } from '@/store/garden.store';
import { motion } from 'framer-motion';

function FlowerSVG({ color, stage }: { color: string; stage: number }) {
  const size = 24 + stage * 8;
  return (
    <svg width={size + 20} height={size + 40} viewBox={`0 0 ${size + 20} ${size + 40}`}>
      <line x1={(size + 20) / 2} y1={size + 30} x2={(size + 20) / 2} y2={size / 2 + 10}
        stroke="#4a7c59" strokeWidth="2" />
      {Array.from({ length: 5 + stage }).map((_, i) => {
        const angle = (i / (5 + stage)) * Math.PI * 2;
        const r = size / 2;
        return (
          <ellipse
            key={i}
            cx={(size + 20) / 2 + Math.cos(angle) * r * 0.6}
            cy={size / 2 + 10 + Math.sin(angle) * r * 0.3}
            rx={r * 0.3} ry={r * 0.5}
            fill={color} opacity={0.85}
            transform={`rotate(${i * (360 / (5 + stage))}, ${(size + 20) / 2}, ${size / 2 + 10})`}
          />
        );
      })}
      <circle cx={(size + 20) / 2} cy={size / 2 + 10} r={size * 0.15} fill="white" opacity={0.9} />
    </svg>
  );
}

interface Props {
  flowers:  FlowerData[];
  onSelect: (userId: string) => void;
}

export function GardenFallback({ flowers, onSelect }: Props) {
  return (
    <div className="w-full h-full overflow-auto p-8">
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
        {flowers.map((flower, i) => {
          const stage = flower.messageCount >= 20 ? 3
            : flower.messageCount >= 10 ? 2
            : flower.messageCount >= 5  ? 1 : 0;
          return (
            <motion.button
              key={flower.userId}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => onSelect(flower.userId)}
              className="flex flex-col items-center gap-2 p-3 rounded-2xl hover:bg-stone-50 transition-colors"
            >
              <FlowerSVG color={flower.flowerColor} stage={stage} />
              <p className="text-xs font-medium text-stone-700 text-center">{flower.name}</p>
              <p className="text-xs text-stone-400">{flower.messageCount} messages</p>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
