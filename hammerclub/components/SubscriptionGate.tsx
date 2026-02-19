import React, { useEffect, useState } from 'react';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../auth/AuthProvider';
import { redirectToCheckout } from '../stripe';
import { Target, Zap, Crown, Check, Loader2 } from 'lucide-react';

export interface SubscriptionData {
  status: 'active' | 'inactive';
  plan: 'free' | 'pro';
  stripeCustomerId?: string;
}

interface SubscriptionGateProps {
  children: React.ReactNode;
}

export function useSubscription() {
  const { user } = useAuth();
  const [subscription, setSubscription] = useState<SubscriptionData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      setSubscription(null);
      setLoading(false);
      return;
    }

    const unsubscribe = onSnapshot(
      doc(db, 'users', user.uid, 'subscription', 'current'),
      (snap) => {
        if (snap.exists()) {
          setSubscription(snap.data() as SubscriptionData);
        } else {
          setSubscription({ status: 'inactive', plan: 'free' });
        }
        setLoading(false);
      },
      () => {
        // On error (e.g. permissions), default to inactive
        setSubscription({ status: 'inactive', plan: 'free' });
        setLoading(false);
      },
    );

    return unsubscribe;
  }, [user]);

  return { subscription, loading };
}

export function SubscriptionGate({ children }: SubscriptionGateProps) {
  const { user } = useAuth();
  const { subscription, loading } = useSubscription();
  const [redirecting, setRedirecting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#09090b] flex items-center justify-center">
        <Loader2 size={32} className="text-emerald-500 animate-spin" />
      </div>
    );
  }

  // Active subscription — render children
  // Also bypass gate when Stripe is not configured yet (no payment link set)
  if (subscription?.status === 'active' || !import.meta.env.VITE_STRIPE_PAYMENT_LINK || import.meta.env.VITE_STRIPE_PAYMENT_LINK === 'https://buy.stripe.com/your-payment-link') {
    return <>{children}</>;
  }

  const handleSubscribe = async () => {
    if (!user) return;
    setRedirecting(true);
    setError(null);
    try {
      const priceId = import.meta.env.VITE_STRIPE_PRO_PRICE_ID || '';
      await redirectToCheckout(priceId, user.uid);
    } catch (err: any) {
      setError(err.message || 'Failed to start checkout');
      setRedirecting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#09090b] flex items-center justify-center p-4">
      <div className="w-full max-w-3xl space-y-8">
        {/* Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex bg-emerald-500 p-2 rounded-xl mx-auto">
            <Target size={28} className="text-black" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-100">
            Choose Your Plan
          </h1>
          <p className="text-zinc-500 text-sm max-w-md mx-auto">
            Unlock the full power of HammerClub's auction intelligence platform.
          </p>
        </div>

        {/* Tier Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Free Tier */}
          <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 space-y-5">
            <div className="flex items-center gap-3">
              <div className="bg-zinc-800 p-2 rounded-lg">
                <Zap size={20} className="text-zinc-400" />
              </div>
              <div>
                <h3 className="font-bold text-zinc-100">Free</h3>
                <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-bold">Current Plan</p>
              </div>
            </div>
            <div className="text-3xl font-bold mono text-zinc-100">
              $0<span className="text-sm text-zinc-500 font-normal">/mo</span>
            </div>
            <ul className="space-y-2.5">
              {[
                'View live auctions',
                'Track up to 5 items',
                'Basic price history',
              ].map((feature) => (
                <li key={feature} className="flex items-center gap-2 text-sm text-zinc-400">
                  <Check size={14} className="text-zinc-600 flex-shrink-0" />
                  {feature}
                </li>
              ))}
            </ul>
            <button
              disabled
              className="w-full py-3 rounded-xl font-bold text-sm border border-zinc-800 text-zinc-600 cursor-default"
            >
              Current Plan
            </button>
          </div>

          {/* Pro Tier */}
          <div className="bg-zinc-900 border border-emerald-500/30 rounded-2xl p-6 space-y-5 relative overflow-hidden">
            <div className="absolute top-3 right-3 bg-emerald-500 text-black text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full">
              Recommended
            </div>
            <div className="flex items-center gap-3">
              <div className="bg-emerald-500/10 p-2 rounded-lg">
                <Crown size={20} className="text-emerald-500" />
              </div>
              <div>
                <h3 className="font-bold text-zinc-100">Pro</h3>
                <p className="text-[10px] text-emerald-500 uppercase tracking-widest font-bold">Full Access</p>
              </div>
            </div>
            <div className="text-3xl font-bold mono text-zinc-100">
              $29<span className="text-sm text-zinc-500 font-normal">/mo</span>
            </div>
            <ul className="space-y-2.5">
              {[
                'Unlimited item tracking',
                'Real-time price alerts',
                'Agent scraping access',
                'Advanced analytics',
                'Priority support',
              ].map((feature) => (
                <li key={feature} className="flex items-center gap-2 text-sm text-zinc-300">
                  <Check size={14} className="text-emerald-500 flex-shrink-0" />
                  {feature}
                </li>
              ))}
            </ul>
            <button
              onClick={handleSubscribe}
              disabled={redirecting}
              className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:bg-zinc-800 disabled:text-zinc-600 text-black font-bold py-3 rounded-xl flex items-center justify-center gap-2 transition-all active:scale-95 text-sm"
            >
              {redirecting ? (
                <><Loader2 size={16} className="animate-spin" /> Redirecting...</>
              ) : (
                <>Subscribe to Pro <Crown size={16} /></>
              )}
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-lg p-3 text-center">
            {error}
          </div>
        )}

        <p className="text-[10px] text-zinc-600 text-center">
          Subscriptions are managed by Stripe. Cancel anytime from your account settings.
        </p>
      </div>
    </div>
  );
}
