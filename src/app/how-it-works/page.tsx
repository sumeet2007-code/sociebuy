"use client";

import React from "react";
import Link from "next/link";
import { CheckCircle2, ArrowRight } from "lucide-react";
import { useSociebuy } from "@/lib/store";

const STEPS = [
  "Join your residential society using your RWA invite code.",
  "Browse available group-buying campaigns curated for move-ins.",
  "Select products and models your apartment needs.",
  "Register non-binding interest (zero charge during interest stage).",
  "Watch neighbour participation grow toward the target buyer threshold.",
  "SOCIEBUY aggregates bulk demand and invites verified suppliers to quote.",
  "Review the final negotiated offer, warranty, GST, delivery & platform fee.",
  "Explicitly confirm your purchase (or decline with zero penalty).",
  "Complete server-verified test-mode payment.",
  "Track coordinated society-gate or doorstep delivery to your unit.",
];

export default function HowItWorksPage() {
  const { defaultPlatformFeePct } = useSociebuy();

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 space-y-10">
      <div>
        <span className="text-xs font-semibold uppercase tracking-wider text-[#10B981]">
          10-Step Collective Purchase Workflow
        </span>
        <h1 className="mt-1 text-3xl font-extrabold text-white">How SOCIEBUY Works</h1>
        <p className="mt-2 text-sm text-slate-400">
          Transparent society-first group buying — with configurable {defaultPlatformFeePct}% platform fee disclosed prior to confirmation.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        {STEPS.map((step, i) => (
          <div key={step} className="sb-card p-5 flex items-start gap-3.5">
            <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#10B981] text-xs font-extrabold text-[#0B0C0E]">
              {i + 1}
            </div>
            <p className="text-sm text-slate-200">{step}</p>
          </div>
        ))}
      </div>

      <div className="sb-card p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs text-slate-300">
          <CheckCircle2 className="h-4 w-4 text-[#F5C431]" />
          Configurable platform fees are clearly displayed on every final checkout breakdown.
        </div>
        <Link
          href="/campaigns"
          className="inline-flex items-center gap-2 rounded-xl bg-[#10B981] px-5 py-2.5 text-xs font-bold text-[#0B0C0E]"
        >
          Explore Active Campaigns <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}
