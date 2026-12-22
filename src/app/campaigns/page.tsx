"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Users, Calendar, ArrowRight } from "lucide-react";
import { useSociebuy } from "@/lib/store";
import { formatINR, getCampaignDemandSummary } from "@/lib/groupbuy";

export default function CampaignsListPage() {
  const { campaigns, societies, products, interests } = useSociebuy();
  const [societyFilter, setSocietyFilter] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");

  const filtered = campaigns.filter((c) => {
    if (societyFilter !== "All" && c.societyId !== societyFilter) return false;
    if (statusFilter !== "All" && c.status !== statusFilter) return false;
    return true;
  });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#10B981]">
            Collective Demand Pools
          </span>
          <h1 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
            Society Group-Buying Campaigns
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Register non-binding interest with your flat units. Orders only confirm when final supplier offers are published and accepted.
          </p>
        </div>

        <div className="flex flex-wrap gap-3">
          <select
            value={societyFilter}
            onChange={(e) => setSocietyFilter(e.target.value)}
            className="rounded-xl border border-[#262930] bg-[#14161A] px-3 py-2 text-xs text-white focus:border-[#10B981] focus:outline-none"
          >
            <option value="All">All Societies</option>
            {societies.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-[#262930] bg-[#14161A] px-3 py-2 text-xs text-white focus:border-[#10B981] focus:outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Open for interest">Open for interest</option>
            <option value="Negotiating">Negotiating</option>
            <option value="Offer ready">Offer ready</option>
            <option value="Fulfilment in progress">Fulfilment in progress</option>
          </select>
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((camp) => {
          const soc = societies.find((s) => s.id === camp.societyId);
          const prod = products.find((p) => p.id === camp.productId);
          const demand = getCampaignDemandSummary(camp, interests);

          return (
            <div key={camp.id} className="sb-card p-6 flex flex-col justify-between gap-5">
              <div className="space-y-3">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-[#F5C431]">{soc?.name}</span>
                  <span className="rounded-full border border-[#262930] bg-[#0B0C0E] px-2.5 py-0.5 text-slate-300">
                    {camp.status}
                  </span>
                </div>

                <h2 className="text-lg font-bold text-white">{camp.name}</h2>
                <p className="text-xs text-slate-400">
                  {prod?.name} ({prod?.model})
                </p>

                <div className="space-y-1.5 rounded-xl border border-[#262930] bg-[#0B0C0E] p-3.5">
                  <div className="flex justify-between text-xs">
                    <span className="inline-flex items-center gap-1 text-slate-400">
                      <Users className="h-3.5 w-3.5 text-[#10B981]" />
                      {demand.totalInterested} / {camp.targetBuyers} buyers
                    </span>
                    <span className="font-bold text-[#10B981]">{demand.progressPct}%</span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[#262930]">
                    <div
                      className="h-full bg-[#10B981]"
                      style={{ width: `${demand.progressPct}%` }}
                    />
                  </div>
                  <div className="text-[11px] text-slate-400">
                    MOQ: {camp.minOrderQuantity} units •{" "}
                    {demand.minMoqMet ? "MOQ Reached" : "Building demand"}
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1 text-slate-400">
                    <Calendar className="h-3.5 w-3.5" /> Ends {camp.endDate}
                  </span>
                  <span className="font-bold text-[#F5C431]">
                    {formatINR(camp.negotiatedOfferPrice || prod?.groupOfferPrice || 0)}
                  </span>
                </div>
              </div>

              <Link
                href={`/campaigns/${camp.id}`}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-[#10B981] py-2.5 text-xs font-bold text-[#0B0C0E] hover:bg-emerald-400"
              >
                Open Campaign &amp; Register Interest <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}
