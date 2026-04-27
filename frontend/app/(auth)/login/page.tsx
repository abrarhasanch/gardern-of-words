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

export default function LoginPage() {
  const router   = useRouter();
  const setAuth  = useAuthStore(s => s.setAuth);
  const [email, setEmail]     = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [shake, setShake]     = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/api/auth/login', { email, password });
      const { token, user } = res.data.data as { token: string; user: { id: string; name: string; email: string; role: 'STUDENT' | 'ADMIN'; sectionId: string | null; flowerColor: string } };
      setAuth(token, user);
      toast.success(`Welcome back, ${user.name}!`);
      if (user.role === 'ADMIN') {
        router.push('/admin');
      } else {
        router.push(`/garden/${user.sectionId}`);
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
    <div className="min-h-screen flex items-center justify-center bg-[--background] px-4">
      <motion.div
        className="w-full max-w-sm"
        animate={shake ? { x: [-10, 10, -10, 10, 0] } : { x: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="text-center mb-8">
          <h1 className="font-[family-name:var(--font-lora)] text-3xl font-semibold text-stone-900 mb-2">Welcome back</h1>
          <p className="text-stone-500 text-sm">Your garden is waiting for you.</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-sm border border-stone-100 p-8 space-y-4">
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

        <p className="text-center text-sm text-stone-500 mt-6">
          No account?{' '}
          <Link href="/register" className="text-[--accent] hover:underline font-medium">
            Create one free
          </Link>
        </p>
      </motion.div>
    </div>
  );
}
