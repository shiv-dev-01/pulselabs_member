import { useState, useEffect } from "react";
import {
  PaymentElement,
  useStripe,
  useElements,
} from "@stripe/react-stripe-js";
import { api } from "../../services/api/config";
import { Button } from "../ui/Button";
import type { CartProduct } from "../../types/products";
import type { WeightLossProduct } from "../../services/api/cart";
import { Lock, Loader2 } from "lucide-react";
import axios from "axios";
import { getStateCode } from "../../utils/stateMapping";

export const REFILL_PENDING_ORDER_KEY = "refill_pending_order";

export interface RefillStripeCheckoutFormProps {
  amountCents: number;
  email: string;
  productId: string;
  orderId: string;
  selectedProduct: WeightLossProduct;
  currentProduct: CartProduct;
  onSuccess: (orderResponse?: { status: number; message: string; order_id?: string }) => void;
  onCancel: () => void;
}

function formatPrice(cents: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
  }).format(cents / 100);
}

export function RefillStripeCheckoutForm({
  amountCents,
  email,
  productId,
  orderId,
  selectedProduct,
  currentProduct,
  onSuccess,
  onCancel,
}: RefillStripeCheckoutFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [elementReady, setElementReady] = useState(false);

  // Persist order data so Refills page can call createOrder_test_parent_order after Stripe redirect
  useEffect(() => {
    const pending = {
      orderId,
      productId,
      product_price: selectedProduct.product_price ?? "",
      email,
      first_name: currentProduct.first_name || "",
      last_name: currentProduct.last_name || "",
      billing_state: currentProduct.billing_state || "",
      state_code: currentProduct.state_code || "",
      state_name: currentProduct.state_name || "",
      billing_postcode: currentProduct.billing_postcode || "",
      billing_address: currentProduct.billing_address || "",
      billing_city: currentProduct.billing_city || "",
      phone: currentProduct.phone || "",
    };
    sessionStorage.setItem(REFILL_PENDING_ORDER_KEY, JSON.stringify(pending));
  }, [orderId, productId, email, currentProduct, selectedProduct]);

  const createOrderWithPaymentIntent = async (paymentIntentId: string) => {
    // Get state code - prefer billing_state, then state_code, then convert state_name
    const stateCode =
      currentProduct.billing_state ||
      currentProduct.state_code ||
      (currentProduct.state_name ? getStateCode(currentProduct.state_name) : "");

    const orderPayload = {
      email: email,
      card_type: 1,
      card_no: "",
      ex_month: "",
      ex_year: "",
      cvv_no: "",
      card_holder_name:
        `${currentProduct.first_name || ""} ${currentProduct.last_name || ""
          }`.trim() || "Refill Customer",
      zip_code: currentProduct.billing_postcode || "",
      state_code: stateCode,
      first_name: currentProduct.first_name || "",
      last_name: currentProduct.last_name || "",
      product_id: productId,
      product_price: selectedProduct.product_price ?? "",
      address: currentProduct.billing_address || "",
      city_name: currentProduct.billing_city || "",
      phone: currentProduct.phone || "",
      promo_codes: "",
      start_url: window.location.href,
      billingSameAsShipping: "YES",
      apple_pay_token: paymentIntentId,
      parent_order: orderId,
      AFFID: "",
      C1: "",
      C2: "",
      C3: "",
    };

    try {
      const response = await api.post("/createOrder_test_parent_order", orderPayload);
      const data = response.data;

      if (data?.error) throw new Error(data.error);
      return data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response) {
        throw new Error(error.response.data?.error || error.response.data?.message || "Failed to create order");
      }
      throw error;
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stripe || !elements || !elementReady) {
      setError("Payment form not ready. Please wait.");
      return;
    }

    setProcessing(true);
    setError(null);

    try {
      const { error: paymentError, paymentIntent } =
        await stripe.confirmPayment({
          elements,
          confirmParams: {
            return_url: `${window.location.origin}/refills?refill_success=1`,
          },
          redirect: "if_required",
        });

      if (paymentError) {
        setError(paymentError.message ?? "Payment failed. Please try again.");
        setProcessing(false);
        return;
      }

      if (paymentIntent && paymentIntent.status === "succeeded") {
        try {
          const orderResponse = await createOrderWithPaymentIntent(paymentIntent.id);
          sessionStorage.removeItem(REFILL_PENDING_ORDER_KEY);
          onSuccess(orderResponse);
        } catch (orderError) {
          console.error("Order creation failed:", orderError);
          setError(
            orderError instanceof Error
              ? orderError.message
              : "Payment succeeded but order recording failed. Please contact support."
          );
        }
      } else if (paymentIntent?.status === "processing") {
        const orderResponse = await createOrderWithPaymentIntent(paymentIntent.id);
        sessionStorage.removeItem(REFILL_PENDING_ORDER_KEY);
        onSuccess(orderResponse);
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Payment failed. Please try again."
      );
    } finally {
      setProcessing(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-lg border border-gray-200 bg-gray-50 p-4 min-h-[200px]">
        <style>{`
          .TabList { display: flex !important; flex-direction: row !important; flex-wrap: wrap !important; gap: 8px !important; }
          .Tab { flex: 1 1 auto !important; min-width: 0 !important; }
          [class*="WalletButtonContainer"] { display: flex !important; flex-direction: row !important; flex-wrap: wrap !important; gap: 8px !important; }
        `}</style>
        <PaymentElement
          onReady={() => setElementReady(true)}
          options={{
            layout: "accordion",
            paymentMethodOrder: ["card", "klarna", "google_pay", "apple_pay"],
            wallets: { applePay: "auto", googlePay: "auto" },
          }}
        />
      </div>

      {error && (
        <div className="rounded-lg bg-red-50 border border-red-200 p-3 text-sm text-red-800">
          {error}
        </div>
      )}

      <div className="flex gap-3 pt-2">
        <Button
          type="button"
          variant="secondary"
          onClick={onCancel}
          disabled={processing}
          className="flex-1"
        >
          Cancel
        </Button>
        <Button
          type="submit"
          disabled={processing || !stripe || !elementReady}
          className="flex-1 bg-primary hover:bg-primary-700 text-white font-semibold"
        >
          {processing ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin inline" />
              Processing...
            </>
          ) : (
            <>
              <Lock className="mr-2 h-4 w-4 inline" />
              Pay {formatPrice(amountCents)}
            </>
          )}
        </Button>
      </div>
    </form>
  );
}
