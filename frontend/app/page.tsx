'use client';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { FlowerSprite } from '@/components/garden/FlowerSprite';

const DEMO_FLOWERS = [
  { userId: 'demo-1', flowerColor: '#c85a6e', messageCount: 18, stage: 3 as const, phase: 0 },
  { userId: 'demo-2', flowerColor: '#a78bfa', messageCount: 8,  stage: 1 as const, phase: 0.8 },
  { userId: 'demo-3', flowerColor: '#f97316', messageCount: 22, stage: 3 as const, phase: 1.6 },
];

const HOW_IT_WORKS = [
  { step: '01', icon: '🔑', title: 'Join a Section',  desc: 'Enter your unique class code to find your garden full of familiar faces.' },
  { step: '02', icon: '💌', title: 'Leave Memories',  desc: 'Write heartfelt messages — signed or anonymous — that bloom into flowers.' },
  { step: '03', icon: '🌱', title: 'Watch it Grow',   desc: 'Every message grows your flower. More love = a fuller, brighter bloom.' },
];

const THEME_CARDS = [
  { name: 'SPRING',  sky: '#87ceeb', ground: '#5a9e3a', color: '#e879a3', icon: '🌸' },
  { name: 'FANTASY', sky: '#2d1b69', ground: '#1a3a2a', color: '#a78bfa', icon: '✨' },
  { name: 'NIGHT',   sky: '#0a0a1a', ground: '#1a2a1a', color: '#60a5fa', icon: '🌙' },
  { name: 'AUTUMN',  sky: '#c2714f', ground: '#8b5e3c', color: '#f97316', icon: '🍂' },
];

const HERO_WORDS = ['Every', 'message', 'blooms', 'into', 'a', 'flower.'];

export default function LandingPage() {
  return (
    <main className="relative min-h-screen bg-[--cream] overflow-x-hidden">
      <div className="grain-overlay" />

      {/* Nav */}
      <nav className="relative z-20 flex justify-between items-center px-8 py-5">
        <span className="font-[family-name:var(--font-playfair)] text-xl font-semibold text-[--forest]">
          Garden of Words
        </span>
        <div className="flex gap-3 items-center">
          <Link href="/login" className="text-sm text-[--forest]/60 hover:text-[--forest] transition px-4 py-2 font-medium">
            Sign in
          </Link>
          <Link href="/register" className="text-sm bg-[--rose] text-white rounded-full px-5 py-2.5 hover:opacity-90 transition font-semibold shadow-md shadow-[--rose]/20">
            Join free
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 min-h-[calc(100vh-72px)] flex items-center px-8 py-16 gap-12">
        {/* Left */}
        <div className="flex-1 max-w-[560px]">
          <motion.p
            className="text-xs font-bold tracking-[0.2em] text-[--sage] uppercase mb-6"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            ✦ For graduating classes
          </motion.p>

          <h1 className="font-[family-name:var(--font-playfair)] text-[76px] leading-[1.04] font-bold text-[--forest] mb-8">
            {HERO_WORDS.map((word, i) => (
              <motion.span
                key={i}
                className="inline-block mr-[0.22em] last:text-[--rose]"
                initial={{ opacity: 0, y: 22 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 + i * 0.1, duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              >
                {word}
              </motion.span>
            ))}
          </h1>

          <motion.p
            className="text-[--forest]/65 text-lg leading-relaxed mb-10 max-w-[440px]"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.85 }}
          >
            A living digital garden where your class shares memories,
            leaves messages, and watches each other bloom — one flower at a time.
          </motion.p>

          <motion.div
            className="flex flex-wrap gap-4 items-center"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.05 }}
          >
            <Link
              href="/login"
              className="px-8 py-3.5 rounded-full bg-[--rose] text-white font-semibold text-base hover:opacity-90 transition btn-pulse shadow-lg shadow-[--rose]/25"
            >
              Enter Your Garden
            </Link>
            <Link
              href="/register"
              className="px-8 py-3.5 rounded-full border-2 border-[--mist] text-[--forest] font-semibold text-base hover:border-[--rose] hover:text-[--rose] transition"
            >
              Create Account
            </Link>
          </motion.div>

          <div className="mt-12 flex gap-4 pointer-events-none select-none">
            {['🌸', '🌼', '🌺', '🌷', '🌻'].map((p, i) => (
              <motion.span
                key={i}
                className="text-2xl opacity-40"
                animate={{ y: [0, -8, 0], rotate: [0, 10, -10, 0] }}
                transition={{ duration: 3 + i * 0.5, repeat: Infinity, delay: i * 0.35, ease: 'easeInOut' }}
              >
                {p}
              </motion.span>
            ))}
          </div>
        </div>

        {/* Right — live demo garden */}
        <div className="hidden lg:flex flex-1 items-end justify-center relative h-[480px]">
          <div className="absolute inset-0 bg-radial-glow pointer-events-none" />

          {DEMO_FLOWERS.map((f, i) => (
            <motion.div
              key={f.userId}
              className="relative z-10"
              style={{
                marginBottom: [0, 60, 20][i],
                marginRight:  i < 2 ? -24 : 0,
              }}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2 + i * 0.2, type: 'spring', stiffness: 120 }}
            >
              <FlowerSprite
                color={f.flowerColor}
                stage={f.stage}
                userId={f.userId}
                isSelected={false}
                isHidden={false}
                onClick={() => {}}
                label=""
                showLabel={false}
                phaseOffset={f.phase}
              />
            </motion.div>
          ))}

          <motion.div
            className="absolute top-16 right-8 bg-[--paper]/90 backdrop-blur-sm rounded-full px-3.5 py-2 text-xs font-semibold text-[--rose] border border-[--rose]/20 shadow-sm"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.9, type: 'spring' }}
          >
            🌸 Most Loved
          </motion.div>
          <motion.div
            className="absolute top-32 right-2 bg-[--paper]/90 backdrop-blur-sm rounded-full px-3.5 py-2 text-xs font-semibold text-[--sage] border border-[--sage]/20 shadow-sm"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 2.3, type: 'spring' }}
          >
            🌱 New Bloom
          </motion.div>
        </div>
      </section>

      {/* How it works */}
      <section className="relative z-10 px-8 py-24 bg-[--paper]">
        <h2 className="font-[family-name:var(--font-playfair)] text-4xl font-bold text-[--forest] text-center mb-4">
          How it works
        </h2>
        <p className="text-center text-[--forest]/50 mb-16 text-base max-w-md mx-auto">
          Three simple steps to leave a permanent piece of yourself behind.
        </p>
        <div className="max-w-3xl mx-auto flex flex-col sm:flex-row gap-8 relative">
          <div className="hidden sm:block absolute top-8 left-[16%] right-[16%] border-t-2 border-dashed border-[--mist]" />
          {HOW_IT_WORKS.map((item, i) => (
            <motion.div
              key={item.step}
              className="flex-1 flex flex-col items-center text-center relative z-10"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.15 }}
            >
              <div className="w-16 h-16 rounded-full bg-[--cream] border-2 border-[--mist] flex items-center justify-center text-2xl mb-4">
                {item.icon}
              </div>
              <p className="text-[10px] font-bold text-[--sage] tracking-[0.2em] uppercase mb-2">{item.step}</p>
              <h3 className="font-[family-name:var(--font-playfair)] text-lg font-semibold text-[--forest] mb-2">{item.title}</h3>
              <p className="text-sm text-[--forest]/55 leading-relaxed">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Theme previews */}
      <section className="relative z-10 px-8 py-24">
        <h2 className="font-[family-name:var(--font-playfair)] text-4xl font-bold text-[--forest] text-center mb-3">
          Four seasons, one garden
        </h2>
        <p className="text-center text-[--forest]/50 mb-14 text-base">
          Every section chooses its own atmosphere.
        </p>
        <div className="max-w-3xl mx-auto grid grid-cols-2 sm:grid-cols-4 gap-4">
          {THEME_CARDS.map((t, i) => (
            <motion.div
              key={t.name}
              className="rounded-3xl overflow-hidden aspect-[4/5] flex flex-col items-center justify-end pb-5 gap-2"
              style={{ background: `linear-gradient(175deg, ${t.sky} 0%, ${t.ground} 100%)` }}
              initial={{ opacity: 0, scale: 0.92 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
            >
              <div className="pointer-events-none">
                <FlowerSprite
                  color={t.color}
                  stage={2}
                  userId={`theme-${t.name}`}
                  isSelected={false}
                  isHidden={false}
                  onClick={() => {}}
                  label=""
                  showLabel={false}
                  phaseOffset={i * 0.7}
                />
              </div>
              <p className="text-white font-semibold text-sm tracking-wide drop-shadow-md">
                {t.icon} {t.name}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 py-12 text-center border-t border-[--mist]">
        <p className="font-[family-name:var(--font-playfair)] text-[--forest]/40 text-sm">
          Garden of Words — Made with ❤️ for graduates
        </p>
      </footer>
    </main>
  );
}
