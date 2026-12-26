import React from 'react';
import { MapContainer, TileLayer, Marker, Popup, Circle } from 'react-leaflet';
import L from 'leaflet';
import { Provider } from '../store/providerStore';

// Fix Leaflet default icon issue with Vite bundler
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const providerIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
  iconSize: [25, 41], iconAnchor: [12, 41], popupAnchor: [1, -34], shadowSize: [41, 41],
});

const PERUNDURAI = { lat: 11.2742, lng: 77.5827 };

interface MapViewProps {
  providers: Provider[];
  height?: string;
}

const MapView: React.FC<MapViewProps> = ({ providers, height = '450px' }) => {
  return (
    <div className="rounded-3xl overflow-hidden border border-slate-200 shadow-sm" style={{ height }}>
      <MapContainer
        center={[PERUNDURAI.lat, PERUNDURAI.lng]}
        zoom={14}
        style={{ height: '100%', width: '100%' }}
        scrollWheelZoom={false}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        {/* Service area circle */}
        <Circle
          center={[PERUNDURAI.lat, PERUNDURAI.lng]}
          radius={8000}
          pathOptions={{ color: '#0B2545', fillColor: '#0066FF', fillOpacity: 0.08, weight: 2, dashArray: '6 4' }}
        />

        {/* Provider markers */}
        {providers.map((p) => (
          <Marker
            key={p.id}
            position={[p.lat || PERUNDURAI.lat, p.lng || PERUNDURAI.lng]}
            icon={providerIcon}
          >
            <Popup>
              <div className="min-w-[190px] p-1">
                <p className="font-extrabold text-slate-900 text-sm leading-tight">{p.company_name}</p>
                <p className="text-xs text-brand-deepblue font-bold mt-0.5">{p.category_name}</p>
                <p className="text-xs text-slate-500 mt-1">📍 {p.location}</p>
                <div className="flex items-center gap-1.5 mt-1.5">
                  <span className="text-amber-500 text-xs font-bold">⭐ {p.rating.toFixed(1)}</span>
                  <span className="text-slate-400 text-xs font-medium">({p.review_count} reviews)</span>
                </div>
                <p className="text-sm font-black text-slate-900 mt-1.5">₹{p.base_price}/visit</p>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full mt-2 inline-block ${
                  p.available ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-500'
                }`}>
                  {p.available ? '● Available' : '○ Offline'}
                </span>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
};

export default MapView;
