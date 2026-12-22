"use client";

import React from "react";
import Link from "next/link";
import { Hammer, Building2, Users } from "lucide-react";
import { useSociebuy } from "@/lib/store";

export default function BuilderDashboardPage() {
  const { societies, campaigns } = useSociebuy();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#F5C431]">
            <Hammer className="h-3.5 w-3.5" /> Builder / Developer Partner Portal
          </span>
          <h1 className="mt-1 text-2xl font-extrabold text-white">
            Handover &amp; Resident Move-In Partnerships
          </h1>
        </div>
        <Link
          href="/societies"
          className="rounded-xl bg-[#10B981] px-4 py-2.5 text-xs font-bold text-[#0B0C0E]"
        >
          Register New Handover Project
        </Link>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        {societies.map((s) => {
          const activeCamps = campaigns.filter((c) => c.societyId === s.id).length;
          return (
            <div key={s.id} className="sb-card p-5 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#10B981]">{s.handoverStatus}</span>
                <span className="text-slate-400">{s.city}</span>
              </div>
              <h2 className="text-lg font-bold text-white flex items-center gap-1.5">
                <Building2 className="h-4 w-4 text-[#F5C431]" /> {s.name}
              </h2>
              <p className="text-xs text-slate-400">
                {s.builderName} • {s.apartmentCount} total apartments
              </p>
              <div className="rounded-xl border border-[#262930] bg-[#0B0C0E] p-3 text-xs space-y-1">
                <div className="flex justify-between">
                  <span className="inline-flex items-center gap-1 text-slate-400">
                    <Users className="h-3.5 w-3.5" /> Residents Onboarded
                  </span>
                  <strong className="text-white">{s.registeredResidentsCount}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Active Group Campaigns</span>
                  <strong className="text-[#10B981]">{activeCamps}</strong>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
