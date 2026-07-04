import React from "react";
import { Skeleton } from "../../../components/ui/Skeleton";

export function AccountDetailsSkeleton() {
  return (
    <div className="space-y-6">
      {/* Profile section */}
      <div
        className="rounded-xl p-6 flex flex-col items-center"
        style={{ backgroundColor: "#F0EFF5", border: "1px solid #D8D8E3" }}
      >
        <Skeleton className="w-24 h-24 rounded-full" />
        <Skeleton className="h-4 w-32 mt-3" />
      </div>

      {/* First / Last name row */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-12 rounded-xl w-full" />
        </div>
        <div className="space-y-2">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-12 rounded-xl w-full" />
        </div>
      </div>

      {/* Email, Phone, DOB, Gender, Emergency */}
      {[1, 2, 3, 4, 5].map((i) => (
        <div key={i} className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-12 rounded-xl w-full" />
        </div>
      ))}

      <div className="pt-2">
        <Skeleton className="h-12 rounded-xl w-full" />
      </div>
    </div>
  );
}
