import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, MapPin, Briefcase, Plus, X, Upload, RefreshCw, Navigation } from 'lucide-react';
import api from '../api/client';
import { useAuthStore } from '../store/authStore';
import logoSrc from '../assets/ServHub.png';

interface Category { id: number; name: string; }

const BRAND_PRESETS: Record<string, string[]> = {
  'AC Services': ['Blue Star Only', 'Mitsubishi', 'Daikin', 'LG', 'Voltas', 'Samsung', 'Multi-Brand'],
  'Plumbing': ['Astral Pipes', 'Finolex', 'Prince Pipes', 'Supreme'],
  'Electrical': ['Havells Certified', 'Schneider', 'Legrand', 'Anchor'],
  'Painting': ['Asian Paints Exclusively', 'Berger', 'Nerolac', 'Dulux'],
  'Appliance Repair': ['Bosch', 'Whirlpool', 'LG', 'Samsung', 'IFB'],
};

const OnboardingProvider: React.FC = () => {
  const navigate = useNavigate();
  const { markOnboarded } = useAuthStore();
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState({
    company_name: '', location: 'Perundurai', lat: 11.2742, lng: 77.5827,
    category_id: '', years_experience: '', base_price: '', brands: [] as string[],
  });
  const [customBrand, setCustomBrand] = useState('');
  const [licenseFile, setLicenseFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/onboarding/categories').then(r => setCategories(r.data)).catch(() => {});
  }, []);

  const selectedCat = categories.find(c => c.id === parseInt(form.category_id))?.name || '';
  const presets = BRAND_PRESETS[selectedCat] || [];

  const toggleBrand = (brand: string) => {
    setForm(f => ({
      ...f,
      brands: f.brands.includes(brand) ? f.brands.filter(b => b !== brand) : [...f.brands, brand],
    }));
  };

  const addCustomBrand = () => {
    if (customBrand.trim() && !form.brands.includes(customBrand.trim())) {
      setForm(f => ({ ...f, brands: [...f.brands, customBrand.trim()] }));
      setCustomBrand('');
    }
  };

  const detectGPS = () => {
    if (!navigator.geolocation) return;
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => { setForm(f => ({ ...f, lat: pos.coords.latitude, lng: pos.coords.longitude })); setGpsLoading(false); },
      () => setGpsLoading(false)
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.company_name || !form.category_id) { setError('Company name and category are required'); return; }
    setLoading(true); setError('');
    try {
      const fd = new FormData();
      Object.entries(form).forEach(([k, v]) => {
        if (k === 'brands') fd.append(k, JSON.stringify(v));
        else fd.append(k, String(v));
      });
      if (licenseFile) fd.append('license', licenseFile);
      await api.post('/onboarding/provider', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      markOnboarded();
      navigate('/provider');
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to save profile');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-lg">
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
                <Building2 size={20} className="text-brand-deepblue" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900">Provider Setup</h2>
                <p className="text-xs text-slate-500 font-medium">List your business on ServHub</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Company Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">Company / Business Name</label>
                <div className="relative">
                  <Building2 size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type="text" value={form.company_name}
                    onChange={e => setForm(f => ({ ...f, company_name: e.target.value }))}
                    placeholder="e.g. Kongu AC Works"
                    className="w-full pl-10 pr-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-brand-deepblue focus:bg-white transition-all text-sm font-medium"
                  />
                </div>
              </div>

              {/* Location + GPS */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">Operating Location</label>
                <div className="relative">
                  <MapPin size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input type="text" value={form.location}
                    onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
                    placeholder="e.g. Perundurai"
                    className="w-full pl-10 pr-32 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-brand-deepblue focus:bg-white transition-all text-sm font-medium"
                  />
                  <button type="button" onClick={detectGPS} disabled={gpsLoading}
                    className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 text-xs bg-brand-deepblue text-white font-semibold px-3 py-1.5 rounded-lg hover:bg-slate-800 transition-colors disabled:opacity-60">
                    {gpsLoading ? <RefreshCw size={11} className="animate-spin" /> : <Navigation size={11} />} GPS Pin
                  </button>
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">Service Category</label>
                <select value={form.category_id}
                  onChange={e => setForm(f => ({ ...f, category_id: e.target.value, brands: [] }))}
                  className="w-full py-3 px-4 bg-slate-50 border-2 border-slate-200 rounded-xl text-slate-900 focus:outline-none focus:border-brand-deepblue focus:bg-white transition-all text-sm font-medium">
                  <option value="">Select a category...</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>

              {/* Brand presets */}
              {presets.length > 0 && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2 uppercase tracking-wider">Supported Brands / Specialization</label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {presets.map(b => (
                      <button key={b} type="button" onClick={() => toggleBrand(b)}
                        className={`text-xs px-3 py-1.5 rounded-full border-2 font-semibold transition-all ${
                          form.brands.includes(b) ? 'bg-brand-deepblue border-brand-deepblue text-white shadow-sm' : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                        }`}>{b}</button>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <input type="text" value={customBrand} onChange={e => setCustomBrand(e.target.value)}
                      placeholder="Add custom brand..."
                      className="flex-1 py-2 px-3 bg-slate-50 border-2 border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-brand-deepblue focus:bg-white transition-all"
                    />
                    <button type="button" onClick={addCustomBrand} className="p-2 bg-brand-deepblue text-white rounded-xl hover:bg-slate-800 transition-colors">
                      <Plus size={16} />
                    </button>
                  </div>
                  {form.brands.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-2">
                      {form.brands.map(b => (
                        <span key={b} className="flex items-center gap-1 text-xs bg-blue-50 text-brand-deepblue border border-blue-200 px-2.5 py-1 rounded-full font-semibold">
                          {b}
                          <button type="button" onClick={() => toggleBrand(b)}><X size={11} /></button>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* Exp + Price */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">Years Exp.</label>
                  <input type="number" min="0" value={form.years_experience}
                    onChange={e => setForm(f => ({ ...f, years_experience: e.target.value }))}
                    placeholder="e.g. 10"
                    className="w-full py-3 px-4 bg-slate-50 border-2 border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-brand-deepblue focus:bg-white transition-all font-medium"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">Base Price (₹)</label>
                  <input type="number" min="0" value={form.base_price}
                    onChange={e => setForm(f => ({ ...f, base_price: e.target.value }))}
                    placeholder="e.g. 450"
                    className="w-full py-3 px-4 bg-slate-50 border-2 border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-brand-deepblue focus:bg-white transition-all font-medium"
                  />
                </div>
              </div>

              {/* License Upload */}
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">License / Certificate (optional)</label>
                <label className="flex items-center gap-2 py-3 px-4 bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl cursor-pointer hover:border-brand-deepblue transition-colors">
                  <Upload size={16} className="text-slate-400" />
                  <span className="text-sm text-slate-600 font-medium">{licenseFile ? licenseFile.name : 'Upload license file (max 5MB)'}</span>
                  <input type="file" className="hidden" accept=".pdf,.jpg,.jpeg,.png"
                    onChange={e => setLicenseFile(e.target.files?.[0] || null)} />
                </label>
              </div>

              {error && <p className="text-sm text-red-600 bg-red-50 border border-red-200 px-3 py-2 rounded-xl font-medium">{error}</p>}

              <button type="submit" disabled={loading}
                className="w-full py-3.5 bg-gradient-to-r from-brand-deepblue to-brand-blue text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:opacity-95 active:scale-[0.98] transition-all disabled:opacity-50 shadow-md mt-2">
                {loading ? <RefreshCw size={16} className="animate-spin" /> : 'List My Business →'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OnboardingProvider;
