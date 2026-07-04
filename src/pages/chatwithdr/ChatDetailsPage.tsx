import { useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ChevronLeft, Stethoscope } from "lucide-react";
import { LoadingBar } from "../../components/ui/LoadingBar";
import { ChatSection } from "../../pages/OrderDetails/components/ChatSection";
import { OrderDetailsSkeleton } from "../../pages/OrderDetails/components/OrderDetailsSkeleton";
import { useOrder } from "../../pages/OrderDetails/hooks/useOrder";
import { storage } from "../../utils/storage";

export function ChatDetailsPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const { order, isLoading, error } = useOrder(orderId);
  const productCategory = storage.getProductCategory();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  if (error) {
    return (
      <div className="text-center py-12 px-4">
        <h2 className="text-xl font-semibold text-gray-900 mb-2">
          Error Loading Order
        </h2>
        <p className="text-gray-600 mb-6">{error}</p>
        <Link
          to="/chat"
          className="inline-flex items-center gap-2 text-gray-900 font-medium hover:underline"
        >
          Return to Chat
        </Link>
      </div>
    );
  }

  return (
    <>
      <LoadingBar isLoading={isLoading} />

      <div className="h-[82dvh] max-h-[96dvh] flex flex-col overflow-hidden bg-[#f0f2f5]">
        <header className="flex items-center gap-3 px-3 py-2.5 shrink-0 safe-top bg-white border-b border-gray-200">
          <Link
            to="/chat"
            className="p-2 -ml-1 rounded-full text-gray-600 hover:bg-gray-100 transition-colors"
            aria-label="Back"
          >
            <ChevronLeft className="w-6 h-6" strokeWidth={2} />
          </Link>
          <div className="flex-1 min-w-0 flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
              <Stethoscope className="w-5 h-5 text-gray-900" />
            </div>
            <div className="min-w-0">
              <h1 className="text-[15px] font-semibold text-gray-900 truncate">Doctor</h1>
              <p className="text-xs text-gray-500 truncate">
                {orderId ? `Order #${orderId}` : "Support"}
              </p>
            </div>
          </div>
        </header>

        <main className="flex-1 flex flex-col min-h-0 overflow-hidden">
          {isLoading ? (
            <div className="p-4">
              <OrderDetailsSkeleton />
            </div>
          ) : order ? (
            <div className="flex-1 flex flex-col min-h-0 w-full">
              <ChatSection
                orderId={orderId ?? ""}
                productCategory={productCategory ?? undefined}
                embedded
              />
            </div>
          ) : null}
        </main>
      </div>
    </>
  );
}
