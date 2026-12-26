import React from 'react';
import logoSrc from '../assets/ServHub.png';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showTagline?: boolean;
  className?: string;
}

const sizes = { sm: 32, md: 48, lg: 80, xl: 120 };

const Logo: React.FC<LogoProps> = ({ size = 'md', showTagline = false, className = '' }) => {
  const px = sizes[size];
  return (
    <div className={`flex flex-col items-center gap-1 ${className}`}>
      <img
        src={logoSrc}
        alt="ServHub Logo"
        width={px}
        height={px}
        style={{ objectFit: 'contain' }}
        draggable={false}
      />
      {showTagline && (
        <p className="text-xs text-slate-500 tracking-widest uppercase font-bold mt-1">
          Find. Book. Fix.
        </p>
      )}
    </div>
  );
};

export default Logo;
