import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, MessageSquare, Clock, FileText } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { LoadingBar } from "../../components/ui/LoadingBar";
import { OrderTimeline } from "./components/OrderTimeline";
import { ProductCard } from "./components/ProductCard";
import { OrderDetailsCard } from "./components/OrderDetailsCard";
import { NeedHelpCard } from "./components/NeedHelpCard";
import { ChatSection } from "./components/ChatSection";
import { OrderDetailsSkeleton } from "./components/OrderDetailsSkeleton";
import { QuickActions } from "./components/QuickActions";
import { TrackingInfo } from "./components/TrackingInfo";
import { useOrder } from "./hooks/useOrder";
import { useIsMobile } from "../../hooks/useIsMobile";
import { storage } from "../../utils/storage";
import { callOrderOpTest } from "../../services/api/orders";

export function OrderDetails() {
  const { orderId } = useParams<{ orderId: string }>();
  const navigate = useNavigate();
  const { order, billingAddress, isLoading, error, refetch } =
    useOrder(orderId);
  const isMobile = useIsMobile();
  const [showChat, setShowChat] = useState(false);
  const productCategory = storage.getProductCategory();
  const chatSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (orderId) {
      callOrderOpTest(orderId).catch((err) =>
        console.error("Order-OP Test API Error:", err)
      );
    }
  }, [orderId]);

  const getStatusLabel = () => {
    if (!order) return "Processing";
    if (order.trackingNumber) return "Shipped";
    return "Processing";
  };

  const locationLabel =
    billingAddress?.billing_state_name ||
    billingAddress?.shipping_state ||
    "";

  const handleNeedHelp = () => {
    if (isMobile) {
      setShowChat(true);
    } else {
      chatSectionRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  };

  if (error) {
    return (
      <div className="text-center py-12">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          Error Loading Order
        </h2>
        <p className="text-gray-600 mb-6">{error}</p>
        <Button onClick={() => navigate("/orders")}>Return to Orders</Button>
      </div>
    );
  }

  return (
    <>
      <LoadingBar isLoading={isLoading} />

      <div className="space-y-6">
        {/* Back link + Prescription button */}
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <button
            type="button"
            onClick={() => navigate("/orders")}
            className="inline-flex items-center gap-1 text-gray-600 hover:text-gray-900 font-medium text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            All Orders
          </button>
          <div className="flex items-center gap-2">
            {/* {orderId && (
              <Button
                variant="primary"
                size="sm"
                disabled={isLoading || !order}
                onClick={() =>
                  order && navigate("/prescription", { state: { orderId } })
                }
                className="!py-2 font-semibold shadow-md ring-2 ring-primary-200 ring-offset-2 disabled:opacity-70 disabled:cursor-not-allowed"
              >
                <FileText className="w-4 h-4 mr-1.5" />
                My Prescription
              </Button>
            )} */}
            {!isLoading && order && billingAddress && (
              <QuickActions
                orderId={orderId!}
                order={order}
                billingAddress={billingAddress}
                onAddressUpdate={refetch}
              />
            )}
          </div>
        </div>

        {isLoading ? (
          <OrderDetailsSkeleton />
        ) : order ? (
          <>
            {/* Status card – light purple, clock + pill + order # */}
            <div className="rounded-xl bg-gray-50 border border-gray-100 p-5 flex flex-wrap items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
                <Clock className="w-6 h-6 text-gray-900" />
              </div>
              <div>
                <span className="inline-flex items-center rounded-full bg-primary-200/80 px-3 py-1 text-sm font-semibold text-gray-900">
                  {getStatusLabel()}
                </span>
                <p className="font-bold text-gray-900 mt-2">Order #{order.id}</p>
              </div>
            </div>

            {/* Order Progress */}
            <OrderTimeline order={order} locationLabel={locationLabel} />

            {/* Product */}
            <ProductCard order={order} />

            {/* Order Details */}
            <OrderDetailsCard order={order} billingAddress={billingAddress} />

            {/* Need Help */}
            <NeedHelpCard onClick={handleNeedHelp} />

            {/* Tracking (if shipped) */}
            {order.trackingNumber && (
              <div className="pt-2">
                <TrackingInfo order={order} />
              </div>
            )}

            {/* Chat Section – Desktop */}
            {!isMobile && (
              <div ref={chatSectionRef} className="rounded-xl bg-white border border-gray-200 shadow-sm p-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">
                  Talk to Doctor
                </h3>
                <ChatSection
                  orderId={orderId!}
                  productCategory={productCategory}
                />
              </div>
            )}
          </>
        ) : null}
      </div>

      {/* Mobile Chat Modal */}
      {isMobile && (
        <>
          <div className="fixed top-20 right-4 z-40">
            <Button
              onClick={() => setShowChat(true)}
              className="shadow-lg flex items-center gap-2 px-4"
            >
              <MessageSquare className="w-5 h-5" />
              <span>Talk to Doctor</span>
            </Button>
          </div>
          {showChat && (
            <div className="fixed inset-0 bg-white z-50">
              <div className="h-full flex flex-col">
                <div className="flex items-center justify-between p-4 border-b bg-white">
                  <h3 className="text-lg font-medium">Talk to Doctor</h3>
                  <Button
                    variant="secondary"
                    onClick={() => setShowChat(false)}
                    className="p-2"
                  >
                    <ArrowLeft className="w-5 h-5" />
                  </Button>
                </div>
                <div className="flex-1 overflow-hidden">
                  <ChatSection
                    orderId={orderId!}
                    productCategory={productCategory}
                  />
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </>
  );
}
