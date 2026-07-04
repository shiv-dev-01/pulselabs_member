import React from "react";
import { Skeleton } from "../../../components/ui/Skeleton";

export function OrderDetailsSkeleton() {
  return (
    <div className="space-y-6">
      {/* Status card skeleton */}
      <div className="rounded-xl bg-gray-50/50 border border-gray-100 p-5 flex items-center gap-4">
        <Skeleton className="w-12 h-12 rounded-full shrink-0" />
        <div className="space-y-2">
          <Skeleton className="h-6 w-24 rounded-full" />
          <Skeleton className="h-5 w-28" />
        </div>
      </div>

      {/* Order Progress skeleton */}
      <div className="rounded-xl bg-white border border-gray-200 p-6">
        <div className="flex items-center gap-2 mb-6">
          <Skeleton className="w-5 h-5 rounded" />
          <Skeleton className="h-6 w-36" />
        </div>
        <div className="space-y-6">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex gap-4">
              <Skeleton className="w-6 h-6 rounded-full shrink-0" />
              <div className="flex-1 space-y-1">
                <Skeleton className="h-4 w-40" />
                <Skeleton className="h-3 w-32" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Product card skeleton */}
      <div className="rounded-xl bg-white border border-gray-200 p-6">
        <div className="flex items-center gap-2 mb-4">
          <Skeleton className="w-5 h-5 rounded" />
          <Skeleton className="h-6 w-20" />
        </div>
        <div className="flex gap-4 mb-4">
          <Skeleton className="w-12 h-12 rounded-lg shrink-0" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-48" />
            <Skeleton className="h-3 w-32" />
          </div>
          <Skeleton className="h-5 w-16" />
        </div>
        <div className="border-t pt-4 space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-24 mt-2" />
        </div>
      </div>

      {/* Order Details card skeleton */}
      <div className="rounded-xl bg-white border border-gray-200 p-6">
        <div className="flex items-center gap-2 mb-4">
          <Skeleton className="w-5 h-5 rounded" />
          <Skeleton className="h-6 w-28" />
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="space-y-1">
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-4 w-32" />
            </div>
          ))}
        </div>
      </div>

      {/* Need Help skeleton */}
      <div className="rounded-xl bg-gray-100 border border-gray-200 p-5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Skeleton className="w-10 h-10 rounded-full" />
          <div className="space-y-1">
            <Skeleton className="h-4 w-44" />
            <Skeleton className="h-3 w-36" />
          </div>
        </div>
        <Skeleton className="w-5 h-5 rounded" />
      </div>
    </div>
  );
}
