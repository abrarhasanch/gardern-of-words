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

function PasswordStrength({ password }: { password: string }) {
  const strength = [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[0-9]/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;

  const colors = ['bg-red-400', 'bg-orange-400', 'bg-yellow-400', 'bg-green-400'];
  const labels = ['Weak', 'Fair', 'Good', 'Strong'];

  return password ? (
    <div className="flex items-center gap-2 mt-1">
      {[0, 1, 2, 3].map(i => (
        <div
          key={i}
          className={`h-1 flex-1 rounded-full transition-all ${i < strength ? colors[strength - 1] : 'bg-stone-200'}`}
        />
      ))}
      <span className="text-xs text-stone-500 w-12">{labels[strength - 1] || ''}</span>
    </div>
  ) : null;
}

export default function RegisterPage() {
  const router  = useRouter();
  const setAuth = useAuthStore(s => s.setAuth);
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', sectionCode: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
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
      const { token, user } = res.data.data as { token: string; user: { id: string; name: string; email: string; role: 'STUDENT' | 'ADMIN'; sectionId: string | null; flowerColor: string } };
      setAuth(token, user);
      toast.success('Welcome to the garden!');
      router.push(`/garden/${user.sectionId}`);
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { error?: string } } })?.response?.data?.error || 'Registration failed';
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[--background] px-4 py-12">
      <motion.div
        className="w-full max-w-sm"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="text-center mb-8">
          <h1 className="font-[family-name:var(--font-lora)] text-3xl font-semibold text-stone-900 mb-2">Plant your seed</h1>
          <p className="text-stone-500 text-sm">Join your section&apos;s garden today.</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-sm border border-stone-100 p-8 space-y-4">
          <Input label="Full Name"     type="text"     value={form.name}        onChange={set('name')}        error={errors['name']}        placeholder="Jane Doe" required />
          <Input label="Email"         type="email"    value={form.email}       onChange={set('email')}       error={errors['email']}       placeholder="you@example.com" required />
          <div>
            <Input label="Password"   type="password" value={form.password}    onChange={set('password')}    error={errors['password']}    placeholder="••••••••" required />
            <PasswordStrength password={form.password} />
          </div>
          <Input label="Confirm"       type="password" value={form.confirm}     onChange={set('confirm')}     error={errors['confirm']}     placeholder="••••••••" required />
          <Input label="Section Code"  type="text"     value={form.sectionCode} onChange={set('sectionCode')} error={errors['sectionCode']} placeholder="e.g. CSE25A" required />
          <Button type="submit" disabled={loading} className="w-full mt-2" size="lg">
            {loading ? 'Creating...' : 'Create Account'}
          </Button>
        </form>

        <p className="text-center text-sm text-stone-500 mt-6">
          Already have an account?{' '}
          <Link href="/login" className="text-[--accent] hover:underline font-medium">Sign in</Link>
        </p>
      </motion.div>
    </div>
  );
}
