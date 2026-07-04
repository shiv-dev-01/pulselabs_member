import React from "react";
import { MessageSquare, ChevronRight } from "lucide-react";

interface NeedHelpCardProps {
  onClick?: () => void;
}

export function NeedHelpCard({ onClick }: NeedHelpCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full rounded-xl bg-gray-100 border border-gray-200 p-5 flex items-center justify-between gap-4 text-left hover:bg-gray-50 transition-colors"
    >
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center shrink-0">
          <MessageSquare className="w-5 h-5 text-gray-600" />
        </div>
        <div>
          <p className="font-semibold text-gray-900">
            Need help with this order?
          </p>
          <p className="text-sm text-gray-600 mt-0.5">
            Message your care team
          </p>
        </div>
      </div>
      <ChevronRight className="w-5 h-5 text-gray-400 shrink-0" />
    </button>
  );
}
