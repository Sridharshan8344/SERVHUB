import React from 'react';
import { Star, MapPin, Clock } from 'lucide-react';
import { Provider } from '../store/providerStore';

interface ProviderCardProps {
  provider: Provider;
  onBook: (provider: Provider) => void;
}

const ProviderCard: React.FC<ProviderCardProps> = ({ provider, onBook }) => {
  const stars = Math.round(provider.rating);

  return (
    <div className="bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-300 transition-all duration-300 hover:-translate-y-0.5 group flex flex-col justify-between">
      <div>
        {/* Header band */}
        <div className="h-2 bg-gradient-to-r from-brand-deepblue via-brand-blue to-brand-green" />

        <div className="p-6">
          {/* Name + availability */}
          <div className="flex items-start justify-between mb-3">
            <div className="flex-1">
              <h3 className="font-extrabold text-slate-900 text-lg leading-snug group-hover:text-brand-deepblue transition-colors">
                {provider.company_name}
              </h3>
              <div className="flex items-center gap-1.5 mt-1">
                <MapPin size={13} className="text-brand-green flex-shrink-0" />
                <span className="text-xs text-slate-500 font-medium truncate">{provider.location}</span>
              </div>
            </div>
            <span className={`ml-2 flex-shrink-0 text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
              provider.available
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-slate-50 text-slate-400 border-slate-200'
            }`}>
              {provider.available ? '● Online' : '○ Offline'}
            </span>
          </div>

          {/* Category + brands */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-brand-deepblue border border-blue-200">
              {provider.category_name}
            </span>
            {provider.brands.slice(0, 2).map((b, i) => (
              <span key={i} className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
                {b}
              </span>
            ))}
            {provider.brands.length > 2 && (
              <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-50 text-slate-500 border border-slate-200">
                +{provider.brands.length - 2} more
              </span>
            )}
          </div>

          {/* Rating + experience */}
          <div className="flex items-center gap-4 mb-5">
            <div className="flex items-center gap-1.5">
              <div className="flex">
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star
                    key={s}
                    size={14}
                    className={s <= stars ? 'text-amber-400 fill-amber-400' : 'text-slate-200 fill-slate-200'}
                  />
                ))}
              </div>
              <span className="text-sm font-extrabold text-slate-900">{provider.rating.toFixed(1)}</span>
              <span className="text-xs text-slate-400 font-medium">({provider.review_count})</span>
            </div>
            <div className="flex items-center gap-1 text-xs text-slate-500 font-medium">
              <Clock size={12} />
              <span>{provider.years_experience}y exp</span>
            </div>
          </div>
        </div>
      </div>

      {/* Price + CTA */}
      <div className="p-6 pt-0">
        <div className="flex items-center justify-between pt-4 border-t border-slate-100">
          <div>
            <p className="text-xs text-slate-400 font-medium">Starting from</p>
            <p className="text-xl font-black text-slate-900">
              ₹{provider.base_price.toLocaleString('en-IN')}
              <span className="text-xs font-normal text-slate-400 ml-0.5">/visit</span>
            </p>
          </div>
          <button
            onClick={() => onBook(provider)}
            disabled={!provider.available}
            className={`px-5 py-2.5 rounded-xl text-sm font-bold transition-all duration-200 ${
              provider.available
                ? 'bg-gradient-to-r from-brand-deepblue to-brand-blue text-white shadow-sm hover:shadow-md hover:scale-105 active:scale-95'
                : 'bg-slate-100 text-slate-400 cursor-not-allowed'
            }`}
          >
            {provider.available ? 'Book Now' : 'Unavailable'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProviderCard;
