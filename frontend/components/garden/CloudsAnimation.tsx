'use client';
import { useEffect, useState } from 'react';

interface Cloud { id: number; x: number; top: string; speed: number }

export function CloudsAnimation() {
  const [clouds, setClouds] = useState<Cloud[]>([]);

  useEffect(() => {
    const vw = window.innerWidth;
    setClouds([
      { id: 1,  top: '2%',  x: Math.random() * vw, speed: 0.15 },
      { id: 2,  top: '25%', x: Math.random() * vw, speed: 0.10 },
      { id: 3,  top: '8%',  x: Math.random() * vw, speed: 0.13 },
      { id: 4,  top: '30%', x: Math.random() * vw, speed: 0.08 },
      { id: 5,  top: '12%', x: Math.random() * vw, speed: 0.14 },
      { id: 6,  top: '18%', x: Math.random() * vw, speed: 0.11 },
      { id: 7,  top: '5%',  x: Math.random() * vw, speed: 0.12 },
      { id: 8,  top: '35%', x: Math.random() * vw, speed: 0.09 },
      { id: 9,  top: '15%', x: Math.random() * vw, speed: 0.16 },
      { id: 10, top: '28%', x: Math.random() * vw, speed: 0.12 },
    ]);
  }, []);

  useEffect(() => {
    if (clouds.length === 0) return;
    const vw = window.innerWidth;
    let raf: number;
    const tick = () => {
      setClouds(prev => prev.map(c => ({
        ...c, x: c.x + c.speed > vw + 150 ? -150 : c.x + c.speed,
      })));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [clouds.length]);

  return (
    <div className="absolute top-0 left-0 w-full h-[40%] overflow-hidden pointer-events-none z-10">
      {clouds.map(c => (
        <div key={c.id} className="absolute" style={{ top: c.top, left: c.x }}>
          <svg width="160" height="80" viewBox="0 0 120 60" fill="none">
            <ellipse cx="30" cy="30" rx="25" ry="20" fill="white" fillOpacity="0.7" />
            <ellipse cx="60" cy="25" rx="35" ry="25" fill="white" fillOpacity="0.7" />
            <ellipse cx="90" cy="30" rx="30" ry="20" fill="white" fillOpacity="0.7" />
          </svg>
        </div>
      ))}
    </div>
  );
}
