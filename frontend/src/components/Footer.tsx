import React from 'react';
import logoSrc from '../assets/ServHub.png';

const Footer: React.FC = () => (
  <footer className="bg-white border-t border-slate-200 py-8 mt-auto">
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <img src={logoSrc} alt="ServHub" className="h-8 w-auto" />
        <div>
          <p className="font-black text-base leading-tight">
            <span className="text-brand-blue">Serv</span>
            <span className="text-brand-green">Hub</span>
          </p>
          <p className="text-[10px] text-slate-500 tracking-widest uppercase font-semibold">Find. Book. Fix.</p>
        </div>
      </div>
      <p className="text-xs text-slate-500 text-center font-medium">
        © {new Date().getFullYear()} ServHub. Serving Perundurai &amp; surrounding areas.
      </p>
      <div className="flex items-center gap-4 text-xs text-slate-500 font-medium">
        <span className="hover:text-brand-deepblue cursor-pointer transition-colors">Privacy Policy</span>
        <span className="text-slate-300">|</span>
        <span className="hover:text-brand-deepblue cursor-pointer transition-colors">Terms of Service</span>
        <span className="text-slate-300">|</span>
        <span className="hover:text-brand-deepblue cursor-pointer transition-colors">Support</span>
      </div>
    </div>
  </footer>
);

export default Footer;
