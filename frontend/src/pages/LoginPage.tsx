import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, ChevronRight, RefreshCw, ArrowLeft, Shield, Inbox } from 'lucide-react';
import { useAuthStore } from '../store/authStore';
import logoSrc from '../assets/ServHub.png';

type Role = 'customer' | 'provider' | 'admin';
type Step = 'email' | 'otp';

const ROLES: { value: Role; label: string; desc: string; emoji: string }[] = [
  { value: 'customer',  label: 'Customer',         desc: 'Book local services',  emoji: '👤' },
  { value: 'provider',  label: 'Service Provider', desc: 'Accept & manage jobs', emoji: '🔧' },
  { value: 'admin',     label: 'Admin',             desc: 'Manage platform',      emoji: '⚙️' },
];

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { sendOtp, verifyOtp, isLoading, error, clearError, user } = useAuthStore();

  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<Role>('customer');
  const [otp, setOtp] = useState(['', '', '', '', '', '']);
  const [countdown, setCountdown] = useState(60);
  const [canResend, setCanResend] = useState(false);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  // Redirect if already logged in
  useEffect(() => {
    if (user) redirectByRole(user.role, user.onboarded);
  }, [user]);

  useEffect(() => {
    clearError();
  }, [step]);

  // Countdown timer
  useEffect(() => {
    if (step !== 'otp') return;
    setCountdown(60);
    setCanResend(false);
    const interval = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) { clearInterval(interval); setCanResend(true); return 0; }
        return c - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [step]);

  const redirectByRole = (r: string, onboarded: boolean) => {
    if (!onboarded) {
      navigate(r === 'provider' ? '/onboarding/provider' : '/onboarding/customer');
    } else {
      navigate(r === 'admin' ? '/admin' : r === 'provider' ? '/provider' : '/dashboard');
    }
  };

  const handleSendOtp = async () => {
    if (!email.trim()) return;
    try {
      await sendOtp(email.trim().toLowerCase(), role);
      setStep('otp');
    } catch {}
  };

  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    const updated = [...otp];
    updated[index] = value.slice(-1);
    setOtp(updated);
    if (value && index < 5) inputRefs.current[index + 1]?.focus();
    if (updated.every(d => d !== '')) {
      handleVerify(updated.join(''));
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handleVerify = async (code: string) => {
    try {
      const u = await verifyOtp(email, code, role);
      redirectByRole(u.role, u.onboarded);
    } catch {}
  };

  const handleResend = async () => {
    setOtp(['', '', '', '', '', '']);
    try {
      await sendOtp(email, role);
    } catch {}
  };

  return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8 animate-slide-up">
          <img src={logoSrc} alt="ServHub" className="w-24 h-24 object-contain drop-shadow-md" />
          <h1 className="text-4xl font-black mt-3 text-slate-900 tracking-tight">
            <span className="text-brand-blue">Serv</span>
            <span className="text-brand-green">Hub</span>
          </h1>
          <p className="text-slate-500 text-sm font-bold tracking-[0.2em] uppercase mt-1">Find. Book. Fix.</p>
        </div>

        {/* Card */}
        <div className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden animate-fade-in">
          <div className="h-1.5 bg-gradient-to-r from-brand-deepblue via-brand-blue to-brand-green" />
          <div className="p-8">

            {step === 'email' ? (
              <>
                <h2 className="text-2xl font-bold text-slate-900 mb-1">Welcome!</h2>
                <p className="text-slate-500 text-sm mb-6">Sign in or create your account</p>

                {/* Role selector */}
                <div className="grid grid-cols-3 gap-2 mb-6">
                  {ROLES.map((r) => (
                    <button
                      key={r.value}
                      onClick={() => setRole(r.value)}
                      className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition-all text-center ${
                        role === r.value
                          ? 'border-brand-deepblue bg-blue-50/60 shadow-sm'
                          : 'border-slate-200 bg-slate-50/70 hover:border-slate-300'
                      }`}
                    >
                      <span className="text-xl">{r.emoji}</span>
                      <span className={`text-xs font-bold ${role === r.value ? 'text-brand-deepblue' : 'text-slate-600'}`}>
                        {r.label}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Email input */}
                <div className="mb-5">
                  <label className="block text-xs font-bold text-slate-700 mb-1.5 uppercase tracking-wider">
                    Gmail Address
                  </label>
                  <div className="relative">
                    <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleSendOtp()}
                      placeholder="username@gmail.com"
                      className="w-full pl-10 pr-4 py-3 bg-slate-50 border-2 border-slate-200 rounded-xl text-slate-900 placeholder-slate-400 focus:outline-none focus:border-brand-deepblue focus:bg-white transition-all text-sm font-medium"
                    />
                  </div>
                </div>

                {error && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm font-medium">
                    {error}
                  </div>
                )}

                <button
                  onClick={handleSendOtp}
                  disabled={isLoading || !email.trim()}
                  className="w-full py-3.5 bg-gradient-to-r from-brand-deepblue to-brand-blue text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:opacity-95 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md"
                >
                  {isLoading ? (
                    <RefreshCw size={16} className="animate-spin" />
                  ) : (
                    <>
                      <Shield size={16} />
                      Send OTP
                      <ChevronRight size={16} />
                    </>
                  )}
                </button>
              </>
            ) : (
              <>
                <button
                  onClick={() => setStep('email')}
                  className="flex items-center gap-1 text-sm font-medium text-slate-500 hover:text-slate-800 mb-5 transition-colors"
                >
                  <ArrowLeft size={14} /> Back
                </button>

                <div className="w-12 h-12 bg-blue-50 border border-blue-200 rounded-2xl flex items-center justify-center mb-4 text-brand-deepblue">
                  <Inbox size={24} />
                </div>

                <h2 className="text-2xl font-bold text-slate-900 mb-2">Check Your Inbox</h2>
                
                {/* Explicit message required by specification */}
                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 mb-6">
                  <p className="text-slate-700 text-sm font-semibold leading-relaxed">
                    6-digit OTP sent to your email inbox. Please enter it below.
                  </p>
                  <p className="text-slate-500 text-xs mt-1 font-mono font-medium truncate">
                    Destination: {email}
                  </p>
                </div>

                {/* 6-digit OTP input boxes */}
                <div className="flex gap-2 justify-center my-6">
                  {otp.map((digit, i) => (
                    <input
                      key={i}
                      ref={(el) => (inputRefs.current[i] = el)}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(i, e.target.value)}
                      onKeyDown={(e) => handleOtpKeyDown(i, e)}
                      className="otp-input"
                    />
                  ))}
                </div>

                {error && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-xl text-red-600 text-sm font-medium">
                    {error}
                  </div>
                )}

                {/* Verification button strictly labeled 'Verify & Continue' */}
                <button
                  onClick={() => handleVerify(otp.join(''))}
                  disabled={isLoading || otp.some(d => !d)}
                  className="w-full py-3.5 bg-gradient-to-r from-brand-deepblue to-brand-blue text-white font-bold rounded-xl flex items-center justify-center gap-2 hover:opacity-95 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed shadow-md mb-4"
                >
                  {isLoading ? <RefreshCw size={16} className="animate-spin" /> : 'Verify & Continue'}
                </button>

                <div className="text-center text-sm">
                  {canResend ? (
                    <button onClick={handleResend} className="text-brand-deepblue font-bold hover:underline">
                      Resend OTP
                    </button>
                  ) : (
                    <span className="text-slate-400 font-medium">Resend code in {countdown}s</span>
                  )}
                </div>
              </>
            )}
          </div>
        </div>

        <p className="text-center text-xs text-slate-500 font-medium mt-6">
          By signing in, you agree to ServHub's Terms of Service
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
