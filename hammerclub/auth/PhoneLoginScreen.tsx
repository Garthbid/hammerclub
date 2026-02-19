import React, { useRef, useState } from 'react';
import { Target, Phone, ShieldCheck, ArrowRight, Loader2 } from 'lucide-react';
import { useAuth } from './AuthProvider';

export function PhoneLoginScreen() {
  const { sendOtp, confirmOtp, error, otpSent } = useAuth();
  const [phone, setPhone] = useState('');
  const [otp, setOtp] = useState('');
  const [sending, setSending] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const recaptchaRef = useRef<HTMLDivElement>(null);

  // Strip everything except digits and leading +, to get E.164 format
  const toE164 = (raw: string): string => {
    const stripped = raw.replace(/[^\d+]/g, '');
    return stripped.startsWith('+') ? stripped : `+${stripped}`;
  };

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone.trim() || !recaptchaRef.current) return;
    setSending(true);
    await sendOtp(toE164(phone), recaptchaRef.current);
    setSending(false);
  };

  const handleConfirmOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!otp.trim()) return;
    setConfirming(true);
    await confirmOtp(otp.trim());
    setConfirming(false);
  };

  return (
    <div className="min-h-screen bg-[#09090b] flex items-center justify-center p-4">
      <div className="w-full max-w-sm space-y-8">
        {/* Logo */}
        <div className="flex flex-col items-center gap-3">
          <div className="bg-emerald-500 p-2.5 rounded-xl">
            <Target size={32} className="text-black" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100">HammerClub</h1>
          <p className="text-zinc-500 text-sm text-center">
            Real-time auction intelligence. Sign in to continue.
          </p>
        </div>

        {/* Card */}
        <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-6">
          {!otpSent ? (
            <form onSubmit={handleSendOtp} className="space-y-4">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-2 block">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+15551234567"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 pl-10 pr-4 text-sm text-zinc-100 focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all placeholder:text-zinc-600"
                    autoFocus
                  />
                </div>
                <p className="text-[10px] text-zinc-600 mt-2">
                  Include country code, e.g. +1 for US, +44 for UK
                </p>
              </div>

              <button
                type="submit"
                disabled={sending || !phone.trim()}
                className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:bg-zinc-800 disabled:text-zinc-600 text-black font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95 text-sm"
              >
                {sending ? (
                  <><Loader2 size={16} className="animate-spin" /> Sending code...</>
                ) : (
                  <>Send Verification Code <ArrowRight size={16} /></>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleConfirmOtp} className="space-y-4">
              <div>
                <label className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-2 block">
                  Verification Code
                </label>
                <div className="relative">
                  <ShieldCheck size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={otp}
                    onChange={(e) => setOtp(e.target.value.replace(/\D/g, ''))}
                    placeholder="000000"
                    className="w-full bg-zinc-950 border border-zinc-800 rounded-xl py-3 pl-10 pr-4 text-sm text-zinc-100 tracking-[0.3em] text-center font-mono focus:outline-none focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 transition-all placeholder:text-zinc-600"
                    autoFocus
                  />
                </div>
                <p className="text-[10px] text-zinc-600 mt-2">
                  Enter the 6-digit code sent to {phone}
                </p>
              </div>

              <button
                type="submit"
                disabled={confirming || otp.length < 6}
                className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:bg-zinc-800 disabled:text-zinc-600 text-black font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95 text-sm"
              >
                {confirming ? (
                  <><Loader2 size={16} className="animate-spin" /> Verifying...</>
                ) : (
                  <>Verify & Sign In <ShieldCheck size={16} /></>
                )}
              </button>

              <button
                type="button"
                onClick={() => window.location.reload()}
                className="w-full text-zinc-500 hover:text-zinc-300 text-xs py-2 transition-colors"
              >
                Use a different number
              </button>
            </form>
          )}

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-lg p-3">
              {error}
            </div>
          )}
        </div>

        <p className="text-[10px] text-zinc-600 text-center">
          By signing in, you agree to the HammerClub Terms of Service.
        </p>
      </div>

      {/* Invisible reCAPTCHA container */}
      <div ref={recaptchaRef} id="recaptcha-container" />
    </div>
  );
}
