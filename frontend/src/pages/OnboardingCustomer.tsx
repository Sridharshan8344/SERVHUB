import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Phone, MapPin, Navigation, CheckCircle, RefreshCw } from 'lucide-react';
import api from '../api/client';
import { useAuthStore } from '../store/authStore';
import logoSrc from '../assets/ServHub.png';

const OnboardingCustomer: React.FC = () => {
  const navigate = useNavigate();
  const { markOnboarded } = useAuthStore();
  const [form, setForm] = useState({ full_name: '', phone: '', location: 'Perundurai', lat: 11.2742, lng: 77.5827 });
  const [loading, setLoading] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [error, setError] = useState('');

  const detectGPS = () => {
    if (!navigator.geolocation) { setError('Geolocation not supported'); return; }
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm(f => ({ ...f, lat: pos.coords.latitude, lng: pos.coords.longitude }));
        setGpsLoading(false);
      },
      () => { setError('Could not get GPS location'); setGpsLoading(false); }
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.full_name.trim() || !form.phone.trim()) { setError('All fields are required'); return; }
    setLoading(true); setError('');
    try {
      await api.post('/onboarding/customer', form);
      markOnboarded();
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to save profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="flex flex-col items-center mb-8 animate-slide-up">
          <img src={logoSrc} alt="ServHub" className="w-16 h-16 object-contain drop-shadow-md" />
          <h1 className="text-3xl font-black mt-2 tracking-tight">
            <span className="text-brand-blue">Serv</span><span className="text-brand-green">Hub</span>
          </h1>
          <p className="text-slate-500 text-xs font-bold tracking-widest uppercase mt-0.5">Find. Book. Fix.</p>
        </div>

        <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden animate-fade-in">
          <div className="h-1.5 bg-gradient-to-r from-brand-deepblue via-brand-blue to-brand-green" />
          <div className="p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-full bg-blue-50 border border-blue-100 flex items-center justify-center">
                <User size={20} className="text-brand-deepblue" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">Set Up Your Profile</h2>
                <p className="text-xs text-slate-500 font-medium">Tell us a bit about yourself</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">Full Name</label>
                <div className="relative">
                  <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text" value={form.full_name}
                    onChange={e => setForm(f => ({ ...f, full_name: e.target.value }))}
                    placeholder="e.g. Rajan Kumar"
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-brand-deepblue focus:bg-white transition-all text-sm font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">Phone Number</label>
                <div className="relative">
                  <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="tel" value={form.phone}
                    onChange={e => setForm(f => ({ ...f, phone: e.target.value }))}
                    placeholder="+91 98765 43210"
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-brand-deepblue focus:bg-white transition-all text-sm font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">Primary Location</label>
                <div className="relative">
                  <MapPin size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text" value={form.location}
                    onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                    placeholder="e.g. Perundurai"
                    className="w-full pl-10 pr-32 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-brand-deepblue focus:bg-white transition-all text-sm font-medium"
                  />
                  <button
                    type="button" onClick={detectGPS}
                    disabled={gpsLoading}
                    className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 text-xs bg-brand-deepblue text-white font-semibold px-3 py-1.5 rounded-lg hover:bg-slate-800 transition-colors disabled:opacity-60"
                  >
                    {gpsLoading ? <RefreshCw size={11} className="animate-spin" /> : <Navigation size={11} />}
                    GPS Pin
                  </button>
                </div>
                {form.lat !== 11.2742 && (
                  <p className="text-xs text-green-700 font-semibold mt-1 flex items-center gap-1">
                    <CheckCircle size={12} /> GPS location captured
                  </p>
                )}
              </div>

              {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded-xl font-medium">{error}</p>}

              <button
                type="submit" disabled={loading}
                className="w-full py-3.5 bg-gradient-to-r from-brand-deepblue to-brand-blue text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:opacity-95 active:scale-[0.98] transition-all disabled:opacity-50 shadow-md mt-2"
              >
                {loading ? <RefreshCw size={16} className="animate-spin" /> : 'Complete Setup →'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingCustomer;
