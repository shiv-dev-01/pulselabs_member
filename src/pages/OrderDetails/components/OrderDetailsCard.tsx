import { format } from "date-fns";
import {
  CheckCircle2,
  Calendar,
  User,
  Mail,
  Phone,
  CreditCard,
  MapPin,
} from "lucide-react";
import type { Order } from "../../../types/orders";
import type { BillingAddressResponse } from "../../../types/orders";
import { storage } from "../../../utils/storage";
import { useUserDetails } from "../../../hooks/useUserDetails";

interface OrderDetailsCardProps {
  order: Order;
  billingAddress: BillingAddressResponse | null;
}

export function OrderDetailsCard({
  order,
  billingAddress,
}: OrderDetailsCardProps) {
  const user = storage.getUserData();
  const { userDetails } = useUserDetails();
  
  // Use API data if available, fallback to localStorage data
  const customerName = userDetails?.first_name && userDetails?.last_name
    ? `${userDetails.first_name} ${userDetails.last_name}`
    : user?.firstName && user?.lastName
      ? `${user.firstName} ${user.lastName}`
      : "Customer";
  const rawEmail = billingAddress?.email ?? user?.email ?? "";
  const rawPhone = billingAddress?.phone ?? "";

  const looksLikeEmail = (value: string | null | undefined) =>
    !!value && value.includes("@");

  let email = rawEmail || rawPhone || "—";
  let phone = rawPhone || "—";

  // If API accidentally swaps email and phone, correct it by detecting the value that looks like an email.
  if (rawEmail && rawPhone) {
    if (looksLikeEmail(rawPhone) && !looksLikeEmail(rawEmail)) {
      email = rawPhone;
      phone = rawEmail;
    } else {
      email = rawEmail;
      phone = rawPhone;
    }
  } else if (!rawEmail && looksLikeEmail(rawPhone)) {
    email = rawPhone;
    phone = "—";
  }

  const location = billingAddress
    ? [billingAddress.billing_city_name || billingAddress.shipping_city, billingAddress.billing_state_name || billingAddress.shipping_state]
        .filter(Boolean)
        .join(", ") || "—"
    : "—";

  return (
    <div className="rounded-xl bg-white border border-gray-200 shadow-sm p-6">
      <div className="flex items-center gap-2 mb-4">
        <CheckCircle2 className="w-5 h-5 text-gray-700" />
        <h3 className="text-lg font-bold text-gray-900">Order Details</h3>
      </div>

      <div className="grid sm:grid-cols-2 gap-6">
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm">
            <Calendar className="w-4 h-4 text-gray-400 shrink-0" />
            <div>
              <p className="text-gray-500">Order Date</p>
              <p className="font-medium text-gray-900">
                {order?.date
                  ? format(new Date(order.date), "MMM d, yyyy")
                  : "—"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <User className="w-4 h-4 text-gray-400 shrink-0" />
            <div>
              <p className="text-gray-500">Customer</p>
              <p className="font-medium text-gray-900">{customerName}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Mail className="w-4 h-4 text-gray-400 shrink-0" />
            <div className="min-w-0">
              <p className="text-gray-500">Email</p>
              <p className="font-medium text-gray-900 truncate">{email}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <Phone className="w-4 h-4 text-gray-400 shrink-0" />
            <div>
              <p className="text-gray-500">Phone</p>
              <p className="font-medium text-gray-900">{phone}</p>
            </div>
          </div>
        </div>
        <div className="space-y-3">
          <div className="flex items-center gap-2 text-sm">
            <CreditCard className="w-4 h-4 text-gray-400 shrink-0" />
            <div>
              <p className="text-gray-500">Payment</p>
              <p className="font-medium text-gray-900">Card on file</p>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <MapPin className="w-4 h-4 text-gray-400 shrink-0" />
            <div>
              <p className="text-gray-500">Location</p>
              <p className="font-medium text-gray-900">{location}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
