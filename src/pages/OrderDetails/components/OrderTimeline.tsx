import { useEffect, useState } from "react";
import { format } from "date-fns";
import {
  MapPin,
  CheckCircle2,
  Circle,
} from "lucide-react";
import { getOrderTimeline } from "../../../services/api";
import type { Order } from "../../../types/orders";
import type { OrderTimelineItem } from "../../../types/orders";

interface OrderTimelineProps {
  order: Order;
  locationLabel?: string;
}

const DISPLAY_LABELS = [
  "Order Posted",
  "Intake Completed",
  "Order Sent to Doctor",
  "Approval Of Prescription",
  "Order Shipped",
] as const;

function getDisplayLabel(apiLabel: string): string {
  if (apiLabel === "Intake Completed") return "Medical Intake";
  return apiLabel;
}

function formatTimestamp(ts: string): string {
  try {
    const d = new Date(ts);
    return isNaN(d.getTime()) ? ts : format(d, "MMM d, yyyy 'at' h:mm a");
  } catch {
    return ts;
  }
}

function getTrackingNumber(item: OrderTimelineItem): string | undefined {
  if (item.label !== "Order Shipped" || !item.data || Array.isArray(item.data))
    return undefined;
  const tracking = (item.data as { tracking_number?: string }).tracking_number;
  return tracking ?? undefined;
}

export function OrderTimeline({ order }: OrderTimelineProps) {
  const [timeline, setTimeline] = useState<OrderTimelineItem[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const orderId = order?.id;

  useEffect(() => {
    if (!orderId) {
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    getOrderTimeline(orderId)
      .then((res) => {
        if (!cancelled && res.status === "success" && Array.isArray(res.data)) {
          setTimeline(res.data);
        } else if (!cancelled) {
          setTimeline([]);
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setError(err?.message || "Failed to load order progress");
          setTimeline([]);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [orderId]);

  const steps = DISPLAY_LABELS.map((label) => {
    const item = timeline?.find((e) => e.label === label);
    const completed = !!item;
    const timeStamp = item?.time_stamp ? formatTimestamp(item.time_stamp) : null;
    const tracking = item ? getTrackingNumber(item) : undefined;
    return {
      label,
      displayLabel: getDisplayLabel(label),
      completed,
      timeStamp,
      tracking,
    };
  });

  const currentIndex = steps.findIndex((s) => !s.completed);
  const currentStepIndex = currentIndex === -1 ? steps.length : currentIndex;

  return (
    <div className="rounded-xl bg-white border border-gray-200 shadow-sm p-6">
      <div className="flex items-center gap-2 mb-6">
        <MapPin className="w-5 h-5 text-gray-700" />
        <h3 className="text-lg font-bold text-gray-900">Order Progress</h3>
      </div>

      {loading ? (
        <div className="space-y-4 py-2">
          {DISPLAY_LABELS.map((_, i) => (
            <div key={i} className="flex gap-4 items-center">
              <div className="h-6 w-6 rounded-full bg-gray-200 animate-pulse shrink-0" />
              <div className="flex-1 h-5 bg-gray-100 rounded animate-pulse" />
            </div>
          ))}
        </div>
      ) : error ? (
        <p className="text-sm text-amber-600 py-2">{error}</p>
      ) : (
        <div className="relative">
          {steps.map((step, index) => {
            const isCompleted = index < currentStepIndex;
            const isCurrent = index === currentStepIndex;
            const isLast = index === steps.length - 1;
            const descParts: string[] = [];
            if (step.timeStamp) descParts.push(step.timeStamp);
            if (step.tracking) descParts.push(`Tracking: ${step.tracking}`);
            if (!step.completed) descParts.push("Pending");
            const desc = descParts.length > 0 ? descParts.join(" • ") : "Pending";

            return (
              <div key={step.label} className="relative flex gap-4 pb-6 last:pb-0">
                {!isLast && (
                  <div
                    className={`absolute left-[11px] top-6 bottom-0 w-0.5 ${
                      isCompleted
                        ? "bg-green-500"
                        : isCurrent
                          ? "bg-primary"
                          : "bg-gray-200"
                    }`}
                  />
                )}

                <div
                  className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                    isCompleted
                      ? "bg-green-500"
                      : isCurrent
                        ? "bg-primary"
                        : "bg-gray-200"
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="h-4 w-4 text-white" />
                  ) : (
                    <Circle
                      className={`h-3 w-3 ${
                        isCurrent ? "text-white fill-white" : "text-gray-400"
                      }`}
                    />
                  )}
                </div>

                <div className="flex-1 min-w-0 pt-0.5">
                  <p
                    className={`font-medium ${
                      isCompleted || isCurrent
                        ? "text-gray-900"
                        : "text-gray-500"
                    }`}
                  >
                    {step.displayLabel}
                  </p>
                  <p
                    className={`text-sm mt-0.5 ${
                      isCompleted || isCurrent
                        ? "text-gray-600"
                        : "text-gray-400"
                    }`}
                  >
                    {desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
