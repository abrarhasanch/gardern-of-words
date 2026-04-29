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

function RegisterIllustration() {
  const flowers = [
    { x: 55,  color: '#c85a6e' },
    { x: 95,  color: '#a78bfa' },
    { x: 135, color: '#e8a23c' },
  ];
  return (
    <svg width="200" height="200" viewBox="0 0 200 200" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="20" y="175" width="160" height="10" rx="5" fill="#5a8c6a" fillOpacity="0.25"/>
      {flowers.map((f, i) => (
        <g key={i}>
          <line x1={f.x} y1={175} x2={f.x} y2={110 + i * 12}
            stroke="#5a8c6a" strokeWidth="3.5" strokeLinecap="round"/>
          <ellipse
            cx={f.x - 10} cy={108 + i * 12}
            rx="9" ry="6"
            fill={f.color} fillOpacity="0.85"
            transform={`rotate(-45 ${f.x - 10} ${108 + i * 12})`}
          />
          <ellipse
            cx={f.x + 10} cy={108 + i * 12}
            rx="9" ry="6"
            fill={f.color} fillOpacity="0.85"
            transform={`rotate(45 ${f.x + 10} ${108 + i * 12})`}
          />
          <circle cx={f.x} cy={103 + i * 12} r="5" fill="white" fillOpacity="0.9"/>
        </g>
      ))}
    </svg>
  );
}

function PasswordStrength({ password }: { password: string }) {
  const strength = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;

  const colors = ['bg-red-400', 'bg-orange-400', 'bg-yellow-400', 'bg-[--sage]'];
  const labels = ['Weak', 'Fair', 'Good', 'Strong'];

  if (!password) return null;
  return (
    <div className="flex items-center gap-2 mt-1.5">
      {[0, 1, 2, 3].map(i => (
        <div key={i} className={`h-1 flex-1 rounded-full transition-all ${i < strength ? colors[strength - 1] : 'bg-[--mist]'}`} />
      ))}
      <span className="text-xs text-[--forest]/50 w-10 text-right">{labels[strength - 1] ?? ''}</span>
    </div>
  );
}

export default function RegisterPage() {
  const router  = useRouter();
  const setAuth = useAuthStore(s => s.setAuth);
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', sectionCode: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm(f => ({ ...f, [k]: e.target.value }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!form.name.trim() || form.name.length < 2) e['name'] = 'Name must be at least 2 characters';
    if (!/\S+@\S+\.\S+/.test(form.email)) e['email'] = 'Valid email required';
    if (form.password.length < 8) e['password'] = 'At least 8 characters';
    if (form.password !== form.confirm) e['confirm'] = 'Passwords do not match';
    if (!form.sectionCode.trim()) e['sectionCode'] = 'Section code required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      const res = await api.post('/api/auth/register', {
        name: form.name, email: form.email, password: form.password, sectionCode: form.sectionCode,
      });
      const { token, user } = res.data.data as {
        token: string;
        user: { id: string; name: string; email: string; role: 'STUDENT' | 'ADMIN'; sectionId: string | null; flowerColor: string };
      };
      setAuth(token, user);
      toast.success('Welcome to the garden!');
      if (user.sectionId) {
        router.push(`/garden/${user.sectionId}`);
      } else {
        router.push('/login');
      }
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Registration failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex w-[40%] bg-[--forest] flex-col items-center justify-center gap-8 px-12 relative overflow-hidden">
        <div className="grain-overlay opacity-[0.02]" />
        {['🌿', '🍃', '🌱'].map((p, i) => (
          <span key={i} className="absolute text-white/5 text-6xl select-none pointer-events-none"
            style={{ top: `${15 + i * 28}%`, left: `${8 + i * 25}%`, transform: `rotate(${i * 20 - 10}deg)` }}>
            {p}
          </span>
        ))}
        <RegisterIllustration />
        <p className="font-[family-name:var(--font-playfair)] text-[--cream]/70 text-center text-lg leading-relaxed italic max-w-[210px]">
          &ldquo;Every great garden starts with one seed.&rdquo;
        </p>
      </div>

      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-[--cream] overflow-y-auto">
        <motion.div
          className="w-full max-w-sm"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Link href="/" className="inline-flex items-center gap-2 text-sm text-[--forest]/50 hover:text-[--forest] transition mb-10">
            ← Back
          </Link>

          <div className="mb-8">
            <h1 className="font-[family-name:var(--font-playfair)] text-4xl font-bold text-[--forest] mb-2">
              Plant your seed
            </h1>
            <p className="text-[--forest]/50 text-base">Join your class garden today.</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input label="Full Name"    type="text"     value={form.name}        onChange={set('name')}        error={errors['name']}        placeholder="Jane Doe" required />
            <Input label="Email"        type="email"    value={form.email}       onChange={set('email')}       error={errors['email']}       placeholder="you@example.com" required />
            <div>
              <Input label="Password"   type="password" value={form.password}    onChange={set('password')}    error={errors['password']}    placeholder="••••••••" required />
              <PasswordStrength password={form.password} />
            </div>
            <Input label="Confirm"      type="password" value={form.confirm}     onChange={set('confirm')}     error={errors['confirm']}     placeholder="••••••••" required />
            <div>
              <Input
                label="Section Code"
                type="text"
                value={form.sectionCode}
                onChange={e => setForm(f => ({ ...f, sectionCode: e.target.value.toUpperCase() }))}
                error={errors['sectionCode']}
                placeholder="e.g. CSE25A"
                required
                className="font-mono tracking-widest"
              />
              <p className="text-xs text-[--forest]/40 mt-1 pl-1">Ask your teacher for the code</p>
            </div>
            <Button type="submit" disabled={loading} className="w-full mt-2" size="lg">
              {loading ? 'Creating...' : 'Create Account'}
            </Button>
          </form>

          <p className="text-center text-sm text-[--forest]/50 mt-8">
            Already have an account?{' '}
            <Link href="/login" className="text-[--rose] hover:underline font-semibold">Sign in</Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
}
