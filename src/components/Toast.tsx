"use client";

import React from "react";
import { CheckCircle2 } from "lucide-react";
import { useSociebuy } from "@/lib/store";

export function Toast() {
  const { toastMessage } = useSociebuy();
  if (!toastMessage) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 animate-fade-in">
      <div className="flex items-center gap-2.5 rounded-2xl border border-[#10B981]/50 bg-[#14161A] px-4 py-3 text-xs font-semibold text-white shadow-2xl">
        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" />
        <span>{toastMessage}</span>
      </div>
    </div>
  );
}
