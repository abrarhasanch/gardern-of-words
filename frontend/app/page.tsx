'use client';
import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import Link from 'next/link';

function FloatingParticles() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width  = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles = Array.from({ length: 60 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 3 + 1,
      speed: Math.random() * 0.4 + 0.1,
      hue: Math.random() * 40 + 320,
      phase: Math.random() * Math.PI * 2,
    }));

    let frame: number;
    let t = 0;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      t += 0.01;
      for (const p of particles) {
        p.y -= p.speed;
        p.x += Math.sin(t + p.phase) * 0.3;
        if (p.y < -10) { p.y = canvas.height + 10; p.x = Math.random() * canvas.width; }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `hsla(${p.hue}, 80%, 70%, 0.5)`;
        ctx.fill();
      }
      frame = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(frame);
  }, []);

  return <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none" />;
}

const features = [
  { icon: '🌸', title: 'Join a Section', desc: 'Enter your unique class code to find your garden full of familiar faces.' },
  { icon: '💌', title: 'Leave Memories', desc: 'Write heartfelt messages — signed or anonymous — that bloom into flowers.' },
  { icon: '🌱', title: 'Watch Your Flower Grow', desc: 'Every message grows your flower. More love = a fuller, brighter bloom.' },
];

export default function LandingPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-gradient-to-b from-[#fdf0f8] via-[#fdf8f0] to-[#f0fdf4] flex flex-col">
      <FloatingParticles />

      <nav className="relative z-10 flex justify-between items-center px-8 py-5">
        <span className="font-[family-name:var(--font-lora)] text-xl font-semibold text-stone-800">Garden of Words</span>
        <div className="flex gap-3">
          <Link href="/login" className="text-sm text-stone-600 hover:text-stone-900 transition px-4 py-2">Sign in</Link>
          <Link href="/register" className="text-sm bg-[--accent] text-white rounded-full px-4 py-2 hover:opacity-90 transition">Join free</Link>
        </div>
      </nav>

      <section className="relative z-10 flex flex-col items-center justify-center flex-1 text-center px-6 py-24 gap-8">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <h1 className="font-[family-name:var(--font-lora)] text-5xl sm:text-7xl font-semibold text-stone-900 leading-tight">
            Leave a piece of<br />your heart.<br />
            <span className="text-[--accent]">Forever.</span>
          </h1>
        </motion.div>

        <motion.p
          className="max-w-xl text-stone-600 text-lg"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
        >
          A living digital garden where your class shares memories, leaves messages,
          and watches each other bloom — one flower at a time.
        </motion.p>

        <motion.div
          className="flex flex-col sm:flex-row gap-4"
          initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}
        >
          <Link
            href="/login"
            className="px-8 py-3 rounded-full bg-[--accent] text-white font-medium text-base hover:opacity-90 transition shadow-lg shadow-pink-200"
          >
            Enter Your Garden
          </Link>
          <Link
            href="/register"
            className="px-8 py-3 rounded-full border-2 border-stone-300 text-stone-700 font-medium text-base hover:border-[--accent] hover:text-[--accent] transition"
          >
            Create Account
          </Link>
        </motion.div>
      </section>

      <section className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-6 px-8 pb-20 max-w-4xl mx-auto w-full">
        {features.map((f, i) => (
          <motion.div
            key={f.title}
            className="bg-white/70 backdrop-blur-sm rounded-3xl p-6 border border-white/80 shadow-sm"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 + i * 0.1 }}
          >
            <div className="text-3xl mb-3">{f.icon}</div>
            <h3 className="font-semibold text-stone-800 mb-1">{f.title}</h3>
            <p className="text-sm text-stone-500 leading-relaxed">{f.desc}</p>
          </motion.div>
        ))}
      </section>
    </main>
  );
}
