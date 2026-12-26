import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Menu, X, MapPin } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import logoSrc from '../assets/ServHub.png';

const Navbar: React.FC = () => {
  const { user, logout } = useAuthStore();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const dashPath = user?.role === 'admin' ? '/admin' : user?.role === 'provider' ? '/provider' : '/dashboard';

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-slate-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to={dashPath} className="flex items-center gap-2 select-none">
            <img src={logoSrc} alt="ServHub" className="h-9 w-auto object-contain" />
            <div className="hidden sm:block">
              <span className="text-xl font-black">
                <span className="text-brand-blue">Serv</span>
                <span className="text-brand-green">Hub</span>
              </span>
              <p className="text-[9px] text-slate-500 -mt-1 tracking-widest uppercase font-semibold">Find. Book. Fix.</p>
            </div>
          </Link>

          {/* Desktop nav */}
          {user && (
            <div className="hidden md:flex items-center gap-4">
              <span className="flex items-center gap-1.5 text-xs text-slate-700 font-medium px-2.5 py-1 bg-slate-50 rounded-full border border-slate-200">
                <MapPin size={13} className="text-brand-green" />
                Perundurai
              </span>
              <div className="h-4 w-px bg-slate-200" />
              <span className="text-xs font-semibold text-brand-deepblue capitalize px-2.5 py-1 bg-blue-50 rounded-full border border-blue-100">
                {user.role === 'provider' ? '🔧 Provider' : user.role === 'admin' ? '⚙️ Admin' : '👤 Customer'}
              </span>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-red-600 transition-colors"
              >
                <LogOut size={15} />
                <span>Logout</span>
              </button>
            </div>
          )}

          {/* Mobile hamburger */}
          {user && (
            <button className="md:hidden p-2 text-slate-700 hover:text-brand-deepblue" onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          )}
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && user && (
        <div className="md:hidden bg-white border-t border-slate-200 px-4 py-3 space-y-2 animate-fade-in shadow-md">
          <p className="text-xs text-slate-500 capitalize">Logged in as <strong className="text-slate-800">{user.role}</strong></p>
          <p className="text-xs text-slate-700">{user.email}</p>
          <button onClick={handleLogout} className="w-full text-left text-sm text-red-600 font-medium flex items-center gap-2 py-1.5">
            <LogOut size={15} /> Logout
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;
