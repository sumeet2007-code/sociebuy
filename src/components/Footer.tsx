import React from "react";
import Link from "next/link";
import { Building2 } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-[#262930] bg-[#0B0C0E] py-10">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-[#10B981]" />
            <span className="text-sm font-bold text-white">SOCIEBUY India</span>
          </div>
          <p className="text-xs text-slate-400">
            Buy together. Save together. All sample counts &amp; ₹4 Cr / ₹10L figures are illustrative demonstration data.
          </p>
        </div>
        <div className="flex flex-wrap gap-4 text-xs text-slate-400">
          <Link href="/marketplace" className="hover:text-[#10B981]">Marketplace</Link>
          <Link href="/campaigns" className="hover:text-[#10B981]">Campaigns</Link>
          <Link href="/societies" className="hover:text-[#10B981]">Societies</Link>
          <Link href="/how-it-works" className="hover:text-[#10B981]">Fees &amp; How It Works</Link>
          <Link href="/admin" className="hover:text-[#10B981]">Admin Console</Link>
        </div>
      </div>
    </footer>
  );
}
