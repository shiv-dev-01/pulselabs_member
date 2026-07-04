import React from "react";
import { Paperclip, Package } from "lucide-react";
import type { Order } from "../../../types/orders";

interface ProductCardProps {
  order: Order;
}

function formatPrice(value: string | number | undefined): string {
  if (value == null || value === "") return "—";
  const num = typeof value === "string" ? parseFloat(value.replace(/[^0-9.]/g, "")) : value;
  if (Number.isNaN(num)) return String(value);
  return `$${num.toFixed(2)}`;
}

export function ProductCard({ order }: ProductCardProps) {
  const product = order.products?.[0];
  const productName = product?.product_name ?? order.productName ?? "Order";
  const sku = product?.sku ?? "";
  const category = order.productCategoryName ?? order.fullorderData?.product_category_name ?? "";
  const price = product?.product_price ?? order.price ?? order.fullorderData?.totalsBreakdown?.total ?? "";
  const subtotal = order.fullorderData?.totalsBreakdown?.subtotal ?? product?.product_price ?? price;
  const total = order.fullorderData?.totalsBreakdown?.total ?? product?.product_price ?? price;

  return (
    <div className="rounded-xl bg-white border border-gray-200 shadow-sm p-6">
      <div className="flex items-center gap-2 mb-4">
        <Paperclip className="w-5 h-5 text-gray-700" />
        <h3 className="text-lg font-bold text-gray-900">Product</h3>
      </div>

      <div className="flex items-start gap-4 mb-4">
        <div className="w-12 h-12 rounded-lg bg-gray-50 flex items-center justify-center shrink-0">
          <Package className="w-6 h-6 text-gray-900" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-medium text-gray-900">{productName}</p>
          {sku && (
            <p className="text-sm text-gray-500 mt-0.5">SKU: {sku}</p>
          )}
          {category && (
            <p className="text-sm text-gray-500">{category}</p>
          )}
        </div>
        <p className="font-bold text-gray-900 shrink-0">
          {formatPrice(price)}
        </p>
      </div>

      <div className="border-t border-gray-100 pt-4 space-y-2">
        <div className="flex justify-between text-sm text-gray-700">
          <span>Subtotal</span>
          <span>{formatPrice(subtotal)}</span>
        </div>
        <div className="flex justify-between text-sm text-gray-700">
          <span>Shipping</span>
          <span className="text-gray-900 font-medium">Free</span>
        </div>
        <div className="flex justify-between font-medium text-gray-900 pt-1">
          <span>Total</span>
          <span>{formatPrice(total)}</span>
        </div>
      </div>
    </div>
  );
}
