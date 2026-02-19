import { loadStripe, Stripe } from '@stripe/stripe-js';

let stripePromise: Promise<Stripe | null> | null = null;

export function getStripe(): Promise<Stripe | null> {
  if (!stripePromise) {
    stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY);
  }
  return stripePromise;
}

export async function redirectToCheckout(priceId: string, userId: string): Promise<void> {
  const stripe = await getStripe();
  if (!stripe) {
    throw new Error('Stripe failed to initialize');
  }

  // Redirect to Stripe Checkout — requires a Checkout Session created server-side,
  // or a Stripe Payment Link. For MVP, we use Payment Links via a direct URL redirect.
  // When you add a backend, replace this with a proper Checkout Session flow.
  const paymentLinkUrl = import.meta.env.VITE_STRIPE_PAYMENT_LINK;
  if (paymentLinkUrl) {
    window.location.href = `${paymentLinkUrl}?client_reference_id=${userId}`;
    return;
  }

  // Fallback: if no payment link, alert the user
  throw new Error(
    'Stripe Payment Link not configured. Set VITE_STRIPE_PAYMENT_LINK in .env.local.',
  );
}
