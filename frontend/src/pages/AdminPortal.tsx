import React, { useEffect, useState } from 'react';
import { Users, Building2, BookOpen, AlertTriangle, RefreshCw, Shield, Activity, BarChart3, IndianRupee } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import api from '../api/client';

interface DashboardData {
  stats: {
    total: number; customers: number; providers_count: number;
    total_providers: number; active_providers: number;
    total_bookings: number; today_bookings: number; completed_bookings: number;
    total_revenue: number;
  };
  categoryStats: { category: string; provider_count: string; avg_rating: string }[];
  riskProviders: { id: number; company_name: string; rating: number; review_count: number; category: string }[];
  recentBookings: { id: number; status: string; created_at: string; customer: string; provider: string }[];
}

const STATUS_COLORS: Record<string, string> = {
  requested: 'bg-amber-50 text-amber-800 border border-amber-200',
  accepted: 'bg-blue-50 text-brand-deepblue border border-blue-200',
  on_the_way: 'bg-purple-50 text-purple-800 border border-purple-200',
  started: 'bg-orange-50 text-orange-800 border border-orange-200',
  completed: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
  cancelled: 'bg-slate-100 text-slate-600 border border-slate-200',
  rejected: 'bg-red-50 text-red-700 border border-red-200',
};

const AdminPortal: React.FC = () => {
  const [data, setData] = useState<DashboardData | null>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [tab, setTab] = useState<'dashboard' | 'users' | 'providers'>('dashboard');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const [dash, userList] = await Promise.all([
        api.get('/admin/dashboard'),
        api.get('/admin/users'),
      ]);
      setData(dash.data);
      setUsers(userList.data);
    } catch {}
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const toggleUser = async (userId: number, currentActive: boolean) => {
    try {
      await api.patch(`/admin/users/${userId}/status`, { is_active: !currentActive });
      setUsers(u => u.map(user => user.id === userId ? { ...user, is_active: !currentActive } : user));
    } catch {}
  };

  if (loading) return (
    <div className="min-h-screen bg-white flex flex-col"><Navbar />
      <div className="flex-1 flex items-center justify-center"><RefreshCw size={32} className="animate-spin text-brand-deepblue" /></div>
    </div>
  );

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">

        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-black text-slate-900 flex items-center gap-2.5">
              <Shield size={28} className="text-brand-deepblue" /> Admin Portal
            </h1>
            <p className="text-slate-500 text-sm mt-1 font-medium">ServHub Operations &amp; Intelligence Console</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 rounded-full shadow-xs">
              <Activity size={13} className="animate-pulse text-emerald-600" /> Platform Operational
            </div>
            <button onClick={load} className="p-2 rounded-xl bg-slate-50 border border-slate-200 hover:border-slate-300 hover:bg-slate-100 transition-colors">
              <RefreshCw size={16} className="text-slate-600" />
            </button>
          </div>
        </div>

        {/* Stats Grid */}
        {data && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-8">
            {[
              { label: 'Total Users', value: data.stats.total, sub: `${data.stats.customers} customers`, Icon: Users, color: 'text-brand-deepblue', bg: 'bg-blue-50 border-blue-100' },
              { label: 'Active Providers', value: data.stats.active_providers, sub: `of ${data.stats.total_providers} total`, Icon: Building2, color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-100' },
              { label: 'Bookings Today', value: data.stats.today_bookings, sub: `${data.stats.completed_bookings} completed`, Icon: BookOpen, color: 'text-purple-700', bg: 'bg-purple-50 border-purple-100' },
              { label: 'Total Revenue', value: `₹${data.stats.total_revenue?.toLocaleString('en-IN') || '0'}`, sub: 'Gross transactions', Icon: IndianRupee, color: 'text-amber-700', bg: 'bg-amber-50 border-amber-100' },
            ].map(({ label, value, sub, Icon, color, bg }) => (
              <div key={label} className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
                <div className={`w-11 h-11 ${bg} border rounded-2xl flex items-center justify-center mb-4`}>
                  <Icon size={22} className={color} />
                </div>
                <p className="text-3xl font-black text-slate-900">{value}</p>
                <p className="text-sm font-bold text-slate-800 mt-1">{label}</p>
                <p className="text-xs text-slate-400 font-medium mt-0.5">{sub}</p>
              </div>
            ))}
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-2.5 mb-6">
          {(['dashboard', 'users', 'providers'] as const).map(t => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-6 py-2.5 rounded-xl text-sm font-bold capitalize transition-all ${
                tab === t
                  ? 'bg-brand-deepblue text-white shadow-sm'
                  : 'bg-slate-50 text-slate-600 border border-slate-200 hover:border-slate-300'
              }`}>
              {t}
            </button>
          ))}
        </div>

        {/* Dashboard Tab */}
        {tab === 'dashboard' && data && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Category Analytics */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
              <h3 className="text-slate-900 font-black text-lg mb-5 flex items-center gap-2">
                <BarChart3 size={20} className="text-brand-deepblue" /> Category Capacity &amp; Ratings
              </h3>
              <div className="space-y-4">
                {data.categoryStats.map(c => (
                  <div key={c.category}>
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="text-slate-900 font-bold">{c.category}</span>
                      <span className="text-slate-500 font-medium">{c.provider_count} providers · ⭐ {c.avg_rating || 'N/A'}</span>
                    </div>
                    <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
                      <div className="h-full bg-gradient-to-r from-brand-deepblue to-brand-blue rounded-full"
                        style={{ width: `${Math.min(100, parseInt(c.provider_count) * 25)}%`, transition: 'width 1s ease' }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Risk Warnings */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm">
              <h3 className="text-slate-900 font-black text-lg mb-5 flex items-center gap-2">
                <AlertTriangle size={20} className="text-amber-500" /> Provider Risk Warnings
              </h3>
              {data.riskProviders.length === 0 ? (
                <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-200">
                  <p className="text-2xl mb-2">🛡️</p>
                  <p className="text-slate-800 font-bold text-sm">All providers maintaining high quality</p>
                  <p className="text-slate-500 text-xs mt-0.5">No providers below 3.5 ⭐ threshold in Perundurai</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {data.riskProviders.map(p => (
                    <div key={p.id} className="flex items-center justify-between bg-amber-50 border border-amber-200 rounded-2xl p-4">
                      <div>
                        <p className="text-slate-900 font-bold text-sm">{p.company_name}</p>
                        <p className="text-xs text-slate-500 font-medium">{p.category} · {p.review_count} reviews</p>
                      </div>
                      <span className="text-amber-700 font-black text-sm bg-amber-100 px-2.5 py-1 rounded-lg">⭐ {p.rating}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Bookings */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-sm lg:col-span-2">
              <h3 className="text-slate-900 font-black text-lg mb-5">Recent Bookings Log</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-slate-400 text-xs uppercase border-b border-slate-200">
                      <th className="text-left pb-3 font-bold">Booking ID</th>
                      <th className="text-left pb-3 font-bold">Customer</th>
                      <th className="text-left pb-3 font-bold">Provider</th>
                      <th className="text-left pb-3 font-bold">Date</th>
                      <th className="text-left pb-3 font-bold">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.recentBookings.map(b => (
                      <tr key={b.id} className="hover:bg-slate-50/80 transition-colors">
                        <td className="py-3.5 text-slate-500 font-mono font-semibold">#{b.id}</td>
                        <td className="py-3.5 text-slate-900 font-semibold">{b.customer}</td>
                        <td className="py-3.5 text-slate-900 font-semibold">{b.provider}</td>
                        <td className="py-3.5 text-slate-500 font-medium">{new Date(b.created_at).toLocaleDateString('en-IN')}</td>
                        <td className="py-3.5">
                          <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${STATUS_COLORS[b.status] || 'bg-slate-100 text-slate-600'}`}>
                            {b.status.replace('_', ' ')}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Users Tab */}
        {tab === 'users' && (
          <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr className="text-slate-600 text-xs uppercase font-extrabold">
                    {['ID', 'Name / Email', 'Role', 'Onboarded', 'Account Status', 'Actions'].map(h => (
                      <th key={h} className="text-left px-5 py-4 font-bold">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {users.map(u => (
                    <tr key={u.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-5 py-4 text-slate-400 font-mono font-semibold">#{u.id}</td>
                      <td className="px-5 py-4">
                        <p className="text-slate-900 font-bold">{u.display_name || '—'}</p>
                        <p className="text-slate-500 text-xs font-medium">{u.email}</p>
                      </td>
                      <td className="px-5 py-4 capitalize">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${
                          u.role === 'admin'
                            ? 'bg-purple-50 text-purple-700 border border-purple-200'
                            : u.role === 'provider'
                            ? 'bg-blue-50 text-brand-deepblue border border-blue-200'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}>{u.role}</span>
                      </td>
                      <td className="px-5 py-4 text-sm">{u.onboarded ? '✅ Yes' : '⏳ Pending'}</td>
                      <td className="px-5 py-4">
                        <span className={`text-xs px-2.5 py-1 rounded-full font-bold ${
                          u.is_active ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'
                        }`}>
                          {u.is_active ? 'Active' : 'Suspended'}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        {u.role !== 'admin' && (
                          <button onClick={() => toggleUser(u.id, u.is_active)}
                            className={`text-xs px-3.5 py-1.5 rounded-xl font-bold transition-all shadow-2xs ${
                              u.is_active
                                ? 'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100'
                                : 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                            }`}>
                            {u.is_active ? 'Suspend' : 'Activate'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
};

export default AdminPortal;
