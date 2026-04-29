'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import useSWR from 'swr';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import toast from 'react-hot-toast';
import api from '@/lib/api';
import { useAuthStore } from '@/store/auth.store';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { timeAgo } from '@/lib/utils';

type AdminTab = 'overview' | 'sections' | 'users' | 'messages' | 'export';

const fetcher = (url: string) => api.get(url).then(r => r.data.data);

interface Stats {
  totals:         { total_sections: number; total_students: number; total_messages: number; total_reactions: number };
  recentActivity: { id: string; content: string; created_at: string; receiver_name: string; section_name: string }[];
  msgPerSection:  { name: string; message_count: number }[];
}

interface SectionRow { id: string; name: string; code: string; theme: string; member_count: number }
interface UserRow    { id: string; name: string; email: string; flower_color: string; created_at: string; section_name: string }
interface MsgRow     { id: string; content: string; is_featured: number; created_at: string; receiver_name: string; section_name: string }

export default function AdminPage() {
  const router  = useRouter();
  const user    = useAuthStore(s => s.user);
  const hydrate = useAuthStore(s => s.hydrate);
  const logout  = useAuthStore(s => s.logout);
  const [tab, setTab] = useState<AdminTab>('overview');

  useEffect(() => { hydrate(); }, [hydrate]);
  useEffect(() => {
    if (!user) { router.push('/login'); return; }
    if (user.role !== 'ADMIN') router.push('/login');
  }, [user, router]);

  const { data: stats }    = useSWR<Stats>('/api/admin/stats',    fetcher, { refreshInterval: 30000 });
  const { data: sections, mutate: mutateSections } = useSWR<SectionRow[]>('/api/sections', fetcher);
  const { data: users,    mutate: mutateUsers }    = useSWR<UserRow[]>('/api/admin/users', fetcher);
  const { data: messages, mutate: mutateMessages } = useSWR<MsgRow[]>('/api/admin/messages', fetcher);

  const [newSection, setNewSection] = useState({ name: '', code: '', theme: 'SPRING' });

  if (!user || user.role !== 'ADMIN') return null;

  const deleteUser = async (id: string) => {
    try {
      await api.delete(`/api/admin/users/${id}`);
      toast.success('User deleted'); mutateUsers();
    } catch {
      toast.error('Failed to delete user');
    }
  };
  const deleteMsg = async (id: string) => {
    try {
      await api.delete(`/api/admin/messages/${id}`);
      toast.success('Message deleted'); mutateMessages();
    } catch {
      toast.error('Failed to delete message');
    }
  };
  const featureMsg = async (id: string, featured: boolean) => {
    try {
      await api.patch(`/api/admin/messages/${id}/feature`, { featured });
      toast.success(featured ? 'Featured!' : 'Unfeatured'); mutateMessages();
    } catch {
      toast.error('Failed to update message');
    }
  };
  const createSection = async () => {
    if (!newSection.name.trim() || !newSection.code.trim()) {
      toast.error('Name and code are required'); return;
    }
    try {
      await api.post('/api/sections', newSection);
      toast.success('Section created'); mutateSections();
      setNewSection({ name: '', code: '', theme: 'SPRING' });
    } catch {
      toast.error('Failed to create section');
    }
  };
  const deleteSection = async (id: string) => {
    try {
      await api.delete(`/api/sections/${id}`);
      toast.success('Section deleted'); mutateSections();
    } catch {
      toast.error('Failed to delete section');
    }
  };
  const exportSection = async (id: string, format: 'json' | 'csv') => {
    try {
      const res = await api.get(`/api/admin/sections/${id}/export?format=${format}`, {
        responseType: 'blob',
      });
      const url = URL.createObjectURL(res.data as Blob);
      const a   = document.createElement('a');
      a.href     = url;
      a.download = `section-${id}.${format}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      toast.error('Export failed');
    }
  };

  const TABS: { key: AdminTab; label: string }[] = [
    { key: 'overview', label: 'Overview' },
    { key: 'sections', label: 'Sections' },
    { key: 'users',    label: 'Users' },
    { key: 'messages', label: 'Messages' },
    { key: 'export',   label: 'Export' },
  ];

  return (
    <div className="flex min-h-screen bg-[--background]">
      {/* Sidebar */}
      <aside className="w-52 bg-[--paper] border-r border-[--mist] flex flex-col py-6 px-4 gap-1">
        <h1 className="font-[family-name:var(--font-playfair)] font-semibold text-[--forest] text-base mb-4 px-2">Admin Panel</h1>
        {TABS.map(t => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`text-left px-3 py-2 rounded-xl text-sm transition-colors ${
              tab === t.key ? 'bg-[--accent]/10 text-[--accent] font-medium' : 'text-[--forest]/70 hover:bg-[--mist]'
            }`}
          >
            {t.label}
          </button>
        ))}
        <div className="mt-auto">
          <Button variant="ghost" size="sm" onClick={() => { logout(); router.push('/login'); }} className="w-full">
            Logout
          </Button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 p-8 overflow-auto">
        {tab === 'overview' && stats && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-[--forest]">Overview</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label: 'Sections', value: stats.totals.total_sections },
                { label: 'Students', value: stats.totals.total_students },
                { label: 'Messages', value: stats.totals.total_messages },
                { label: 'Reactions', value: stats.totals.total_reactions },
              ].map(s => (
                <Card key={s.label} className="text-center">
                  <p className="text-3xl font-bold text-[--accent]">{s.value}</p>
                  <p className="text-sm text-[--forest]/50 mt-1">{s.label}</p>
                </Card>
              ))}
            </div>
            <Card>
              <h3 className="font-medium text-[--forest] mb-4">Messages per Section</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={stats.msgPerSection}>
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis tick={{ fontSize: 12 }} />
                  <Tooltip />
                  <Bar dataKey="message_count" fill="var(--accent)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
            <Card>
              <h3 className="font-medium text-[--forest] mb-3">Recent Activity</h3>
              <div className="space-y-2">
                {stats.recentActivity.map(a => (
                  <div key={a.id} className="flex items-start justify-between gap-4 py-2 border-b border-[--mist] last:border-0">
                    <div>
                      <p className="text-sm text-[--forest]/70 line-clamp-1">{a.content}</p>
                      <p className="text-xs text-[--forest]/40">To {a.receiver_name} · {a.section_name}</p>
                    </div>
                    <p className="text-xs text-[--forest]/40 whitespace-nowrap">{timeAgo(a.created_at)}</p>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}

        {tab === 'sections' && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold text-[--forest]">Sections</h2>
            <Card>
              <h3 className="font-medium text-[--forest] mb-4">Create Section</h3>
              <div className="flex gap-3 flex-wrap">
                <input value={newSection.name} onChange={e => setNewSection(p => ({ ...p, name: e.target.value }))}
                  placeholder="Name" className="border rounded-xl px-3 py-2 text-sm flex-1 min-w-0 outline-none" />
                <input value={newSection.code} onChange={e => setNewSection(p => ({ ...p, code: e.target.value.toUpperCase() }))}
                  placeholder="Code (e.g. CSE25A)" className="border rounded-xl px-3 py-2 text-sm flex-1 min-w-0 outline-none" />
                <select value={newSection.theme} onChange={e => setNewSection(p => ({ ...p, theme: e.target.value }))}
                  className="border rounded-xl px-3 py-2 text-sm outline-none">
                  {['SPRING','FANTASY','NIGHT','AUTUMN'].map(t => <option key={t}>{t}</option>)}
                </select>
                <Button onClick={createSection} size="sm">Create</Button>
              </div>
            </Card>
            <Card>
              <table className="w-full text-sm">
                <thead><tr className="text-left text-[--forest]/50 border-b border-[--mist]">
                  <th className="pb-2">Name</th><th className="pb-2">Code</th><th className="pb-2">Theme</th><th className="pb-2">Members</th><th />
                </tr></thead>
                <tbody>
                  {(sections || []).map(s => (
                    <tr key={s.id} className="border-b border-[--mist] last:border-0">
                      <td className="py-2 font-medium">{s.name}</td>
                      <td className="py-2">
                        <button onClick={() => { navigator.clipboard.writeText(s.code); toast.success('Copied!'); }}
                          className="font-mono bg-[--mist] px-2 py-0.5 rounded text-xs hover:bg-[--mist]">
                          {s.code}
                        </button>
                      </td>
                      <td className="py-2 text-[--forest]/50">{s.theme}</td>
                      <td className="py-2 text-[--forest]/50">{s.member_count}</td>
                      <td className="py-2 text-right">
                        <Button variant="danger" size="sm" onClick={() => deleteSection(s.id)}>Delete</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </div>
        )}

        {tab === 'users' && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-[--forest]">Students</h2>
            <Card>
              <table className="w-full text-sm">
                <thead><tr className="text-left text-[--forest]/50 border-b border-[--mist]">
                  <th className="pb-2">Name</th><th className="pb-2">Email</th><th className="pb-2">Section</th><th className="pb-2">Joined</th><th />
                </tr></thead>
                <tbody>
                  {(users || []).map(u => (
                    <tr key={u.id} className="border-b border-[--mist] last:border-0">
                      <td className="py-2 flex items-center gap-2">
                        <span className="w-3 h-3 rounded-full flex-shrink-0" style={{ background: u.flower_color }} />
                        {u.name}
                      </td>
                      <td className="py-2 text-[--forest]/50">{u.email}</td>
                      <td className="py-2 text-[--forest]/50">{u.section_name}</td>
                      <td className="py-2 text-[--forest]/40 text-xs">{new Date(u.created_at).toLocaleDateString()}</td>
                      <td className="py-2 text-right">
                        <Button variant="danger" size="sm" onClick={() => deleteUser(u.id)}>Remove</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </div>
        )}

        {tab === 'messages' && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-[--forest]">Messages</h2>
            <Card>
              <table className="w-full text-sm">
                <thead><tr className="text-left text-[--forest]/50 border-b border-[--mist]">
                  <th className="pb-2">Content</th><th className="pb-2">To</th><th className="pb-2">Section</th><th className="pb-2">Date</th><th />
                </tr></thead>
                <tbody>
                  {(messages || []).map(m => (
                    <tr key={m.id} className="border-b border-[--mist] last:border-0">
                      <td className="py-2 max-w-xs">
                        <p className="line-clamp-2 text-[--forest]/70">{m.content}</p>
                        {m.is_featured === 1 && <span className="text-xs text-amber-600">⭐ Featured</span>}
                      </td>
                      <td className="py-2 text-[--forest]/50">{m.receiver_name}</td>
                      <td className="py-2 text-[--forest]/50">{m.section_name}</td>
                      <td className="py-2 text-[--forest]/40 text-xs">{timeAgo(m.created_at)}</td>
                      <td className="py-2 text-right flex gap-1 justify-end">
                        <Button variant="secondary" size="sm" onClick={() => featureMsg(m.id, m.is_featured !== 1)}>
                          {m.is_featured ? 'Unfeature' : 'Feature'}
                        </Button>
                        <Button variant="danger" size="sm" onClick={() => deleteMsg(m.id)}>Del</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </div>
        )}

        {tab === 'export' && (
          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-[--forest]">Export</h2>
            {(sections || []).map(s => (
              <Card key={s.id}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">{s.name}</p>
                    <p className="text-sm text-[--forest]/70">{s.member_count} members</p>
                  </div>
                  <div className="flex gap-2">
                    <button onClick={() => exportSection(s.id, 'json')}
                      className="text-sm text-[--forest] border border-[--mist] rounded-full px-3 py-1.5 hover:bg-[--mist] transition">
                      JSON
                    </button>
                    <button onClick={() => exportSection(s.id, 'csv')}
                      className="text-sm text-[--forest] border border-[--mist] rounded-full px-3 py-1.5 hover:bg-[--mist] transition">
                      CSV
                    </button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
