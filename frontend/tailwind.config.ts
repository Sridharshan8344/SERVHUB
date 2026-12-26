/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          deepblue:   '#0B2545',
          dark:       '#0B2545',
          forest:     '#FFFFFF',
          card:       '#FFFFFF',
          border:     '#E2E8F0',
          blue:       '#0066FF',
          'blue-light': '#3385FF',
          'blue-deep': '#0B2545',
          green:      '#00C853',
          'green-light': '#33D97B',
          muted:      '#64748B',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      backgroundImage: {
        'gradient-brand': 'linear-gradient(135deg, #0B2545 0%, #0066FF 100%)',
        'gradient-logo': 'linear-gradient(135deg, #0066FF 0%, #00C853 100%)',
      },
      animation: {
        'spin-slow':   'spin 3s linear infinite',
        'pulse-slow':  'pulse 3s ease-in-out infinite',
        'fade-in':     'fadeIn 0.4s ease-out',
        'slide-up':    'slideUp 0.4s ease-out',
      },
      keyframes: {
        fadeIn:  { from: { opacity: '0' }, to: { opacity: '1' } },
        slideUp: { from: { opacity: '0', transform: 'translateY(20px)' }, to: { opacity: '1', transform: 'translateY(0)' } },
      },
    },
  },
  plugins: [],
};
