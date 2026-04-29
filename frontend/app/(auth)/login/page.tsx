'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';

function LoginIllustration() {
  return (
    <svg width="180" height="280" viewBox="0 0 180 280" fill="none" xmlns="http://www.w3.org/2000/svg">
      <path d="M90 260 C88 220 90 180 90 140" stroke="#5a8c6a" strokeWidth="5" strokeLinecap="round"/>
      <ellipse cx="72" cy="210" rx="20" ry="8" fill="#5a8c6a" fillOpacity="0.7"
        transform="rotate(-40 72 210)"/>
      <ellipse cx="108" cy="190" rx="18" ry="7" fill="#5a8c6a" fillOpacity="0.5"
        transform="rotate(35 108 190)"/>
      {Array.from({ length: 8 }, (_, i) => {
        const a = (i / 8) * Math.PI * 2 - Math.PI / 2;
        const px = 90 + Math.cos(a) * 28;
        const py = 140 + Math.sin(a) * 28;
        return (
          <ellipse
            key={i}
            cx={px} cy={py}
            rx="13" ry="22"
            fill="#c85a6e"
            fillOpacity="0.85"
            transform={`rotate(${(a * 180) / Math.PI + 90} ${px} ${py})`}
          />
        );
      })}
      <circle cx="90" cy="140" r="13" fill="#fffbf2"/>
      <circle cx="90" cy="140" r="7" fill="#e8a23c" fillOpacity="0.6"/>
      {[68, 83, 98, 113].map((x, i) => (
        <circle key={i} cx={x} cy={270} r={3.5 - i * 0.3} fill="#5a8c6a" fillOpacity="0.3"/>
      ))}
    </svg>
  );
}

export default function LoginPage() {
  const router   = useRouter();
  const setAuth  = useAuthStore(s => s.setAuth);
  const [email, setEmail]       = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading]   = useState(false);
  const [shake, setShake]       = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/api/auth/login', { email, password });
      const { token, user } = res.data.data as {
        token: string;
        user: { id: string; name: string; email: string; role: 'STUDENT' | 'ADMIN'; sectionId: string | null; flowerColor: string };
      };
      setAuth(token, user);
      toast.success(`Welcome back, ${user.name}!`);
      if (user.role === 'ADMIN') {
        router.push('/admin');
      } else if (user.sectionId) {
        router.push(`/garden/${user.sectionId}`);
      } else {
        router.push('/login');
      }
    } catch {
      setShake(true);
      setTimeout(() => setShake(false), 600);
      toast.error('Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex w-[40%] bg-[--forest] flex-col items-center justify-center gap-8 px-12 relative overflow-hidden">
        <div className="grain-overlay opacity-[0.02]" />
        {['🌸', '🌺', '🌼'].map((p, i) => (
          <span key={i} className="absolute text-white/5 text-6xl select-none pointer-events-none"
            style={{ top: `${20 + i * 25}%`, left: `${10 + i * 30}%`, transform: `rotate(${i * 30}deg)` }}>
            {p}
          </span>
        ))}
        <LoginIllustration />
        <p className="font-[family-name:var(--font-playfair)] text-[--cream]/70 text-center text-lg leading-relaxed italic max-w-[200px]">
          &ldquo;Your garden remembers everything.&rdquo;
        </p>
      </div>

      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-[--cream]">
        <motion.div
          className="w-full max-w-sm"
          animate={shake ? { x: [-10, 10, -8, 8, -4, 4, 0] } : { x: 0 }}
          transition={{ duration: 0.45 }}
        >
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-[--forest]/50 hover:text-[--forest] transition mb-10">
            ← Back
          </Link>

          <div className="mb-8">
            <h1 className="font-[family-name:var(--font-playfair)] text-4xl font-bold text-[--forest] mb-2">
              Welcome back
            </h1>
            <p className="text-[--forest]/50 text-base">Your flowers missed you.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              required
            />
            <Input
              label="Password"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
            <Button type="submit" disabled={loading} className="w-full mt-2" size="lg">
              {loading ? 'Signing in...' : 'Sign In'}
            </Button>
          </form>

          <p className="text-center text-sm text-[--forest]/50 mt-8">
            No account?{' '}
            <Link href="/register" className="text-[--rose] hover:underline font-semibold">
              Create one free
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
