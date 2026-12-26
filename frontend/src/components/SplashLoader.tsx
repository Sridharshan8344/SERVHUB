import React, { useEffect, useState } from 'react';
import logoSrc from '../assets/ServHub.png';

interface SplashLoaderProps {
  onDone: () => void;
}

const SplashLoader: React.FC<SplashLoaderProps> = ({ onDone }) => {
  const [opacity, setOpacity] = useState(1);

  useEffect(() => {
    const fadeTimer = setTimeout(() => setOpacity(0), 1800);
    const doneTimer = setTimeout(onDone, 2300);
    return () => { clearTimeout(fadeTimer); clearTimeout(doneTimer); };
  }, [onDone]);

  return (
    <div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-white"
      style={{ opacity, transition: 'opacity 0.5s ease-out' }}
    >
      <div className="flex flex-col items-center gap-6 animate-slide-up">
        <img
          src={logoSrc}
          alt="ServHub"
          className="w-32 h-32 object-contain drop-shadow-xl"
        />
        <div className="text-center">
          <h1 className="text-4xl font-black tracking-tight">
            <span className="text-brand-blue">Serv</span>
            <span className="text-brand-green">Hub</span>
          </h1>
          <p className="text-slate-500 text-sm font-semibold tracking-[0.3em] uppercase mt-1">Find. Book. Fix.</p>
        </div>
        {/* Loading bar */}
        <div className="w-48 h-1.5 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand-deepblue via-brand-blue to-brand-green"
            style={{ animation: 'loadBar 1.8s ease-out forwards' }}
          />
        </div>
      </div>
      <style>{`
        @keyframes loadBar {
          from { width: 0%; }
          to   { width: 100%; }
        }
      `}</style>
    </div>
  );
};

export default SplashLoader;
