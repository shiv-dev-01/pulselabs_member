import { useState, useEffect } from "react";
import { loadStripe } from "@stripe/stripe-js";
import { Elements } from "@stripe/react-stripe-js";
import { RefillStripeCheckoutForm } from "./RefillStripeCheckoutForm";
import { supabase } from "../../lib/supabase";
import { api } from "../../services/api/config";
import type { CartProduct } from "../../types/products";
import type { WeightLossProduct } from "../../services/api/cart";

const stripePromise = loadStripe(
  import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY ||

  // "pk_test_51SNaB7IhoWmDLcL2TUF6CeNQriTkKJOWOornEM4bRR85pYIrWmLHW0KwSavmpoQrH63vBd2c7PepC85gDRcijZ0X00bYx7BcLN"
  // import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY ||
  ""
  // "pk_test_51SZakyPs3iKdnCjDJtQYmy9PYy094fSvWVG0KsjOidBtixrBVOPV2QBxRjMZZhOp0JBQ9LPhxqRx0CyQgMBSBaFx00JIzKr3ce"
);

const appearance = {
  theme: "stripe" as const,
  variables: {
    colorPrimary: "#D87220",
    colorBackground: "#ffffff",
    colorText: "#1a1a2e",
    colorDanger: "#ef4444",
    borderRadius: "12px",
  },
};

export interface RefillStripePaymentProps {
  amountCents: number;
  email: string;
  productId: string;
  orderId: string;
  selectedProduct: WeightLossProduct;
  currentProduct: CartProduct;
  onSuccess: (orderResponse?: { status: number; message: string; order_id?: string }) => void;
  onCancel: () => void;
}

export function RefillStripePayment({
  amountCents,
  email,
  productId,
  orderId,
  selectedProduct,
  currentProduct,
  onSuccess,
  onCancel,
}: RefillStripePaymentProps) {
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!email || amountCents <= 0) return;

    let cancelled = false;

    async function createPaymentIntent() {
      setLoading(true);
      setError(null);
      try {
        const { data, error: fnError } = await supabase.functions.invoke(
          // "create-payment-intent-sandbox",
          "create-payment-intent",
          {
            body: {
              email,
              amount: amountCents,
              currency: "usd",
              returnUrl: `${window.location.origin}/refills?refill_success=1`,
            },
          }
        );

        if (fnError) throw new Error(fnError.message);
        if (data?.error) throw new Error(data.error);
        if (!data?.clientSecret) throw new Error("No client secret returned");

        const paymentIntentId =
          data.paymentIntentId ??
          data.clientSecret.split("_secret_")[0];

        await api.post("/store-payment-intent", {
          email,
          payment_intent_id: paymentIntentId,
          amount: amountCents,
        });

        if (!cancelled) {
          setClientSecret(data.clientSecret);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Failed to initialize payment"
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    createPaymentIntent();
    return () => {
      cancelled = true;
    };
  }, [email, amountCents]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-8">
        <div className="animate-spin rounded-full h-10 w-10 border-2 border-gray-900 border-t-transparent" />
        <p className="mt-3 text-sm text-gray-600">
          Preparing secure payment...
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg bg-red-50 border border-red-200 p-4">
        <p className="text-sm font-medium text-red-800">{error}</p>
        <div className="flex gap-2 mt-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="text-sm font-medium text-gray-900 hover:text-gray-800"
          >
            Try again
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="text-sm font-medium text-gray-600 hover:text-gray-800"
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  if (!clientSecret) return null;

  return (
    <Elements stripe={stripePromise} options={{ clientSecret, appearance }}>
      <RefillStripeCheckoutForm
        amountCents={amountCents}
        email={email}
        productId={productId}
        orderId={orderId}
        selectedProduct={selectedProduct}
        currentProduct={currentProduct}
        onSuccess={onSuccess}
        onCancel={onCancel}
      />
    </Elements>
  );
}
