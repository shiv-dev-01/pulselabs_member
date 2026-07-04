import React from "react";
import { useNavigate } from "react-router-dom";
import { format } from "date-fns";
import { Clock, ChevronRight } from "lucide-react";
import type { Order } from "../../../types/orders";

interface OrderListProps {
  orders: Order[];
}

function getStatusLabel(order: Order): string {
  if (isOrderDeclined(order.order_status)) return "Declined";
  switch (order.status) {
    case "processing":
      return "Processing";
    case "shipped":
      return "Shipped";
    case "delivered":
      return "Delivered";
    default:
      return "Processing";
  }
}

function isOrderDeclined(orderStatus?: string | number): boolean {
  return orderStatus === "7" || orderStatus === 7;
}

export function OrderList({ orders }: OrderListProps) {
  const navigate = useNavigate();

  const handleOrderClick = (order: Order) => {
    if (!isOrderDeclined(order.order_status)) {
      navigate(`/orders/${order.id}`);
    }
  };

  const formatPrice = (price?: string) => {
    if (!price) return null;
    const num = parseFloat(price.replace(/[^0-9.]/g, ""));
    if (Number.isNaN(num)) return price;
    return `$${num.toFixed(2)}`;
  };

  return (
    <div className="space-y-4">
      {orders.map((order) => {
        const declined = isOrderDeclined(order.order_status);
        return (
          <div
            key={order.id}
            role="button"
            tabIndex={0}
            onClick={() => handleOrderClick(order)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                handleOrderClick(order);
              }
            }}
            className={`rounded-2xl bg-white border border-gray-200 shadow-sm p-5 flex items-center gap-4 transition-all ${
              declined
                ? "opacity-60 cursor-not-allowed"
                : "cursor-pointer hover:shadow-md hover:border-gray-300"
            }`}
          >
            {/* Left: circular icon */}
            <div className="w-12 h-12 rounded-full bg-gray-100 flex items-center justify-center shrink-0">
              <Clock className="w-6 h-6 text-gray-900" />
            </div>

            {/* Main content */}
            <div className="flex-1 min-w-0">
              <p className="font-bold text-gray-900 text-base">
                #{order.id}
              </p>
              <p className="text-sm text-gray-600 mt-0.5 truncate">
                {order.productName || "Order"}
              </p>
              <p className="text-sm text-gray-500 mt-0.5">
                {format(new Date(order.date), "MMM d, yyyy")}
              </p>
              {order.price != null && order.price !== "" && (
                <p className="font-bold text-gray-900 text-sm mt-1">
                  {formatPrice(order.price) ?? order.price}
                </p>
              )}
            </div>

            {/* Right: status pill + chevron */}
            <div className="flex flex-col items-end justify-between self-stretch shrink-0">
              <span
                className={`inline-flex items-center rounded-full px-3 py-1.5 text-xs font-semibold ${
                  declined
                    ? "bg-red-100 text-red-700"
                    : "bg-gray-100 text-gray-800"
                }`}
              >
                {getStatusLabel(order)}
              </span>
              <ChevronRight
                className={`w-5 h-5 text-gray-400 mt-auto ${
                  declined ? "opacity-50" : ""
                }`}
                aria-hidden
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}
