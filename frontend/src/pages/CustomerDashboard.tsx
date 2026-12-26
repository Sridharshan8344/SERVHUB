import React, { useEffect, useState } from 'react';
import { MapPin, Search, SlidersHorizontal, Map, List, RefreshCw, X } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import ProviderCard from '../components/ProviderCard';
import MapView from '../components/MapView';
import { useProviderStore, Provider } from '../store/providerStore';
import { useBookingStore } from '../store/bookingStore';
import { useNavigate } from 'react-router-dom';

const CATEGORY_ICONS: Record<string, string> = {
  'AC Services': '❄️', 'Plumbing': '🔧', 'Electrical': '⚡', 'Painting': '🎨', 'Appliance Repair': '🛠️',
};

const BRAND_OPTIONS: Record<string, string[]> = {
  'AC Services': ['Blue Star Only', 'Mitsubishi', 'Daikin', 'LG', 'Multi-Brand AC'],
  'Plumbing': ['Astral Pipes', 'Finolex'],
  'Electrical': ['Havells Certified', 'Schneider'],
  'Painting': ['Asian Paints Exclusively', 'Berger', 'Nerolac'],
  'Appliance Repair': ['Bosch', 'Whirlpool', 'LG', 'Samsung'],
};

const CustomerDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { providers, categories, filters, isLoading, fetchProviders, fetchCategories, setFilters } = useProviderStore();
  const { createBooking } = useBookingStore();
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [bookingProvider, setBookingProvider] = useState<Provider | null>(null);
  const [bookingNotes, setBookingNotes] = useState('');
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  useEffect(() => {
    fetchCategories();
    fetchProviders();
  }, []);

  const handleCategoryFilter = (cat: string) => {
    const newCat = filters.category === cat ? '' : cat;
    setFilters({ category: newCat, brand: '' });
    fetchProviders({ category: newCat, brand: '' });
  };

  const handleBrandFilter = (brand: string) => {
    setFilters({ brand });
    fetchProviders({ brand });
  };

  const handleBook = async () => {
    if (!bookingProvider) return;
    setBookingLoading(true);
    try {
      const booking = await createBooking(bookingProvider.id, bookingNotes);
      setBookingSuccess(true);
      setTimeout(() => {
        setBookingProvider(null);
        setBookingSuccess(false);
        navigate(`/booking/${booking.id}`);
      }, 1500);
    } catch { setBookingLoading(false); }
  };

  const availableBrands = BRAND_OPTIONS[filters.category] || [];

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        {/* Location Banner */}
        <div className="bg-slate-50 border border-slate-200 rounded-2xl px-6 py-5 flex items-center justify-between mb-6 shadow-sm">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-green-50 border border-green-200 flex items-center justify-center">
              <MapPin size={24} className="text-brand-green" />
            </div>
            <div>
              <p className="text-xs text-slate-500 font-semibold uppercase tracking-wider">Showing providers near</p>
              <p className="text-slate-900 font-extrabold text-xl">📍 {filters.location}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-3xl font-black text-brand-deepblue">{providers.length}</span>
            <span className="text-xs text-slate-500 font-medium leading-tight">verified<br/>providers</span>
          </div>
        </div>

        {/* Category Pills */}
        <div className="flex gap-2.5 overflow-x-auto pb-2 mb-4 scrollbar-none">
          <button
            onClick={() => { setFilters({ category: '', brand: '' }); fetchProviders({ category: '', brand: '' }); }}
            className={`flex-shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold border-2 transition-all ${
              !filters.category
                ? 'bg-brand-deepblue text-white border-brand-deepblue shadow-sm'
                : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
            }`}
          >
            🌐 All Services
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleCategoryFilter(cat.name)}
              className={`flex-shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-bold border-2 transition-all ${
                filters.category === cat.name
                  ? 'bg-brand-deepblue text-white border-brand-deepblue shadow-sm'
                  : 'bg-white text-slate-700 border-slate-200 hover:border-slate-300'
              }`}
            >
              {CATEGORY_ICONS[cat.name] || '🔨'} {cat.name}
            </button>
          ))}
        </div>

        {/* Brand Filters */}
        {availableBrands.length > 0 && (
          <div className="flex items-center gap-2 overflow-x-auto pb-2 mb-5 scrollbar-none">
            <span className="flex-shrink-0 text-xs font-bold text-slate-500 uppercase tracking-wider px-1">Brand:</span>
            {availableBrands.map((brand) => (
              <button key={brand} onClick={() => handleBrandFilter(filters.brand === brand ? '' : brand)}
                className={`flex-shrink-0 text-xs px-3.5 py-1.5 rounded-full border-2 font-bold transition-all ${
                  filters.brand === brand
                    ? 'bg-blue-50 text-brand-deepblue border-brand-deepblue shadow-xs'
                    : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                }`}>
                {brand}
              </button>
            ))}
          </div>
        )}

        {/* View Toggle + Refresh */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex bg-slate-100 border border-slate-200 rounded-xl p-1">
            <button onClick={() => setViewMode('list')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                viewMode === 'list' ? 'bg-brand-deepblue text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}>
              <List size={16} /> List View
            </button>
            <button onClick={() => setViewMode('map')}
              className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                viewMode === 'map' ? 'bg-brand-deepblue text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
              }`}>
              <Map size={16} /> Map View
            </button>
          </div>
          <button onClick={() => fetchProviders()} disabled={isLoading}
            className="flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-brand-deepblue transition-colors">
            <RefreshCw size={15} className={isLoading ? 'animate-spin' : ''} />
            {isLoading ? 'Loading...' : 'Refresh'}
          </button>
        </div>

        {/* Map View */}
        {viewMode === 'map' && <MapView providers={providers} height="520px" />}

        {/* List View */}
        {viewMode === 'list' && (
          <>
            {isLoading ? (
              <div className="flex items-center justify-center py-24">
                <RefreshCw size={32} className="animate-spin text-brand-deepblue" />
              </div>
            ) : providers.length === 0 ? (
              <div className="text-center py-20 bg-slate-50 border border-slate-200 rounded-3xl">
                <p className="text-5xl mb-4">🔍</p>
                <p className="text-slate-900 font-bold text-lg">No service providers found</p>
                <p className="text-slate-500 text-sm mt-1">Try resetting or adjusting your category/brand filters</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {providers.map((p) => (
                  <ProviderCard key={p.id} provider={p} onBook={(prov) => { setBookingProvider(prov); setBookingNotes(''); }} />
                ))}
              </div>
            )}
          </>
        )}
      </main>

      <Footer />

      {/* Booking Modal */}
      {bookingProvider && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-md overflow-hidden animate-slide-up">
            <div className="h-1.5 bg-gradient-to-r from-brand-deepblue via-brand-blue to-brand-green" />
            <div className="p-6">
              {bookingSuccess ? (
                <div className="text-center py-8">
                  <div className="text-5xl mb-3">✅</div>
                  <h3 className="text-xl font-bold text-slate-900">Booking Sent!</h3>
                  <p className="text-slate-500 text-sm mt-1 font-medium">Redirecting to tracker...</p>
                </div>
              ) : (
                <>
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-bold text-slate-900">{bookingProvider.company_name}</h3>
                      <p className="text-xs text-slate-500 mt-0.5 font-medium">📍 {bookingProvider.location}</p>
                    </div>
                    <button onClick={() => setBookingProvider(null)} className="p-1.5 rounded-full hover:bg-slate-100 transition-colors">
                      <X size={18} className="text-slate-500" />
                    </button>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 mb-4">
                    <div className="flex justify-between text-sm mb-1.5">
                      <span className="text-slate-500 font-medium">Visiting service fee</span>
                      <span className="font-extrabold text-slate-900">₹{bookingProvider.base_price}/visit</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-slate-500 font-medium">Category</span>
                      <span className="text-slate-900 font-semibold">{bookingProvider.category_name}</span>
                    </div>
                  </div>
                  <textarea value={bookingNotes} onChange={e => setBookingNotes(e.target.value)}
                    placeholder="Describe the issue (e.g. AC cooling problem, leaking pipe)..."
                    rows={3}
                    className="w-full px-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-brand-deepblue resize-none mb-4 font-medium"
                  />
                  <div className="flex gap-3">
                    <button onClick={() => setBookingProvider(null)} className="flex-1 py-3 border-2 border-slate-200 text-slate-700 rounded-xl font-bold hover:bg-slate-50 transition-colors">
                      Cancel
                    </button>
                    <button onClick={handleBook} disabled={bookingLoading}
                      className="flex-1 py-3 bg-gradient-to-r from-brand-deepblue to-brand-blue text-white font-bold rounded-xl hover:opacity-95 active:scale-[0.98] transition-all disabled:opacity-50 flex items-center justify-center gap-2 shadow-md">
                      {bookingLoading ? <RefreshCw size={15} className="animate-spin" /> : '📲 Confirm Booking'}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default CustomerDashboard;
