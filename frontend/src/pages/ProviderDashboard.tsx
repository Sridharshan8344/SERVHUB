import React, { useEffect, useState } from 'react';
import { ToggleLeft, ToggleRight, RefreshCw, CheckCircle, XCircle, TrendingUp, IndianRupee, Briefcase } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import BookingStatusBadge from '../components/BookingStatusBadge';
import { useBookingStore, BookingStatus } from '../store/bookingStore';
import { useNavigate } from 'react-router-dom';
import api from '../api/client';

const ProviderDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { bookings, fetchBookings, updateStatus, isLoading } = useBookingStore();
  const [available, setAvailable] = useState(true);
  const [toggling, setToggling] = useState(false);
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    fetchBookings();
    api.get('/providers/me/profile').then(r => {
      setProfile(r.data);
      setAvailable(r.data.available);
    }).catch(() => {});
  }, []);

  const toggleAvailability = async () => {
    if (!profile) return;
    setToggling(true);
    try {
      await api.patch(`/providers/${profile.id}/availability`, { available: !available });
      setAvailable(!available);
    } catch {}
    setToggling(false);
  };

  const pending = bookings.filter(b => b.status === 'requested');
  const active = bookings.filter(b => ['accepted', 'on_the_way', 'started'].includes(b.status));
  const completed = bookings.filter(b => b.status === 'completed');
  const totalRevenue = completed.reduce((s, b) => s + (b.total_amount || 0), 0);

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar />
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">

        {/* Top: Profile + Availability */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 flex items-center justify-between shadow-xs">
          <div>
            <h2 className="text-2xl font-black text-slate-900">{profile?.company_name || 'My Business'}</h2>
            <p className="text-slate-500 text-sm mt-1 font-medium">📍 {profile?.location || 'Perundurai'}</p>
            {profile?.category_name && (
              <span className="inline-block mt-2.5 text-xs font-bold px-3 py-1 bg-blue-50 text-brand-deepblue border border-blue-200 rounded-full">
                {profile.category_name}
              </span>
            )}
          </div>
          <div className="flex flex-col items-end gap-2">
            <button onClick={toggleAvailability} disabled={toggling}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold text-sm transition-all shadow-xs ${
                available
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-300 hover:bg-emerald-100'
                  : 'bg-slate-200 text-slate-600 border border-slate-300 hover:bg-slate-300'
              }`}>
              {toggling ? <RefreshCw size={14} className="animate-spin" /> : available ? <ToggleRight size={20} /> : <ToggleLeft size={20} />}
              {available ? 'Online (Accepting Jobs)' : 'Offline (Paused)'}
            </button>
            <p className="text-[11px] text-slate-400 font-medium">Toggle availability anytime</p>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: 'Total Jobs', value: bookings.length, icon: Briefcase, color: 'text-brand-deepblue', bg: 'bg-blue-50 border-blue-100' },
            { label: 'Pending Requests', value: pending.length, icon: RefreshCw, color: 'text-amber-600', bg: 'bg-amber-50 border-amber-200' },
            { label: 'Active Jobs', value: active.length, icon: CheckCircle, color: 'text-emerald-700', bg: 'bg-emerald-50 border-emerald-200' },
            { label: 'Total Earnings', value: `₹${totalRevenue.toLocaleString('en-IN')}`, icon: IndianRupee, color: 'text-purple-700', bg: 'bg-purple-50 border-purple-200' },
          ].map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
              <div className={`w-10 h-10 ${bg} border rounded-xl flex items-center justify-center mb-3`}>
                <Icon size={18} className={color} />
              </div>
              <p className="text-2xl font-black text-slate-900">{value}</p>
              <p className="text-xs text-slate-500 font-semibold mt-0.5">{label}</p>
            </div>
          ))}
        </div>

        {/* Incoming Requests */}
        {pending.length > 0 && (
          <div>
            <h3 className="text-slate-900 font-black text-lg mb-3 flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
              Incoming Requests ({pending.length})
            </h3>
            <div className="space-y-3">
              {pending.map(b => (
                <div key={b.id} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <p className="font-extrabold text-slate-900 text-base">{b.customer_name || 'Customer'}</p>
                      <p className="text-xs text-slate-500 font-medium mt-0.5">📍 {b.customer_location || 'Perundurai'}</p>
                      {b.notes && <p className="text-sm text-slate-700 mt-2 bg-slate-50 p-2.5 rounded-xl border border-slate-200 italic">"{b.notes}"</p>}
                    </div>
                    <BookingStatusBadge status={b.status as BookingStatus} />
                  </div>
                  <div className="flex gap-3">
                    <button onClick={() => updateStatus(b.id, 'rejected')}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2.5 border-2 border-red-200 text-red-600 rounded-xl font-bold text-sm hover:bg-red-50 transition-colors">
                      <XCircle size={15} /> Reject
                    </button>
                    <button onClick={() => { updateStatus(b.id, 'accepted'); navigate(`/booking/${b.id}`); }}
                      className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-gradient-to-r from-brand-deepblue to-brand-blue text-white rounded-xl font-bold text-sm hover:opacity-95 shadow-sm transition-all">
                      <CheckCircle size={15} /> Accept Job
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* All Bookings */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-slate-900 font-black text-lg">All Bookings</h3>
            <button onClick={fetchBookings} disabled={isLoading} className="text-slate-500 hover:text-brand-deepblue transition-colors">
              <RefreshCw size={15} className={isLoading ? 'animate-spin' : ''} />
            </button>
          </div>
          {bookings.length === 0 ? (
            <div className="text-center py-14 bg-slate-50 border border-slate-200 rounded-2xl">
              <p className="text-4xl mb-3">📭</p>
              <p className="text-slate-900 font-bold">No bookings yet</p>
              <p className="text-slate-500 text-sm mt-1">Bookings will appear here when local customers book your service</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {bookings.map(b => (
                <div key={b.id}
                  onClick={() => navigate(`/booking/${b.id}`)}
                  className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex items-center justify-between cursor-pointer hover:bg-slate-100/80 hover:border-slate-300 transition-colors">
                  <div>
                    <p className="text-slate-900 font-bold text-sm">{b.customer_name || 'Customer'}</p>
                    <p className="text-slate-500 text-xs mt-0.5">{b.invoice_number} · {new Date(b.created_at).toLocaleDateString('en-IN')}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-slate-900 font-black text-sm">₹{b.total_amount?.toLocaleString('en-IN')}</span>
                    <BookingStatusBadge status={b.status as BookingStatus} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ProviderDashboard;
