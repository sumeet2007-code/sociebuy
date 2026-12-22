"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Building2, Users, Megaphone, Truck, Copy } from "lucide-react";
import { useSociebuy } from "@/lib/store";
import { getCampaignDemandSummary } from "@/lib/groupbuy";

export default function SocietyAdminDashboardPage() {
  const {
    societies,
    currentUser,
    campaigns,
    interests,
    orders,
    deliveries,
    users,
    publishAnnouncement,
    showToast,
  } = useSociebuy();

  const society = societies.find((s) => s.id === currentUser.societyId) || societies[0];
  const societyCampaigns = campaigns.filter((c) => c.societyId === society.id);
  const societyOrders = orders.filter(
    (o) => o.societyId === society.id && o.orderStatus === "confirmed"
  );
  const societyDeliveries = deliveries.filter((d) => d.societyId === society.id);
  // Privacy boundary: Society admin sees apartment labels only, NEVER private resident payment refs
  const societyResidents = users
    .filter((u) => u.societyId === society.id && u.role === "resident")
    .slice(0, 12);

  const [annTitle, setAnnTitle] = useState("");
  const [annBody, setAnnBody] = useState("");

  const copyCode = () => {
    if (society.societyCode && typeof navigator !== "undefined") {
      navigator.clipboard?.writeText(society.societyCode);
      showToast(`Copied invite code ${society.societyCode}`);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#10B981]">
            Society Administrator Console
          </span>
          <h1 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">{society.name}</h1>
          <p className="text-xs text-slate-400">
            {society.builderName} • {society.city}, {society.state} • {society.apartmentCount} Flats
          </p>
        </div>

        <button
          type="button"
          onClick={copyCode}
          className="inline-flex items-center gap-2 rounded-xl border border-[#F5C431]/40 bg-[#F5C431]/10 px-4 py-2.5 text-xs font-bold text-[#F5C431]"
        >
          <Copy className="h-3.5 w-3.5" /> Invite Code: {society.societyCode}
        </button>
      </div>

      {/* KPIs */}
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="sb-card p-5">
          <div className="text-xs text-slate-400">Registered Residents</div>
          <div className="mt-2 text-2xl font-extrabold text-white">
            {society.registeredResidentsCount}
          </div>
        </div>
        <div className="sb-card p-5">
          <div className="text-xs text-slate-400">Active Campaigns</div>
          <div className="mt-2 text-2xl font-extrabold text-[#10B981]">
            {societyCampaigns.length}
          </div>
        </div>
        <div className="sb-card p-5">
          <div className="text-xs text-slate-400">Confirmed Orders</div>
          <div className="mt-2 text-2xl font-extrabold text-[#F5C431]">{societyOrders.length}</div>
        </div>
        <div className="sb-card p-5">
          <div className="text-xs text-slate-400">Gate Deliveries Scheduled</div>
          <div className="mt-2 text-2xl font-extrabold text-white">
            {societyDeliveries.length}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Campaigns & Progress */}
        <div className="lg:col-span-7 sb-card p-6 space-y-4">
          <h2 className="flex items-center gap-2 text-base font-bold text-white">
            <Building2 className="h-4 w-4 text-[#10B981]" /> Society Campaign Progress
          </h2>
          {societyCampaigns.map((camp) => {
            const d = getCampaignDemandSummary(camp, interests);
            return (
              <div key={camp.id} className="rounded-xl border border-[#262930] bg-[#0B0C0E] p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <Link href={`/campaigns/${camp.id}`} className="text-sm font-bold text-white hover:text-[#10B981]">
                    {camp.name}
                  </Link>
                  <span className="text-xs text-[#F5C431]">{camp.status}</span>
                </div>
                <div className="flex justify-between text-xs text-slate-400">
                  <span>{d.totalInterested} / {camp.targetBuyers} apartments</span>
                  <span className="font-bold text-[#10B981]">{d.progressPct}%</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-[#262930]">
                  <div className="h-full bg-[#10B981]" style={{ width: `${d.progressPct}%` }} />
                </div>
              </div>
            );
          })}
        </div>

        {/* Announcements Publisher */}
        <div className="lg:col-span-5 sb-card p-6 space-y-4">
          <h2 className="flex items-center gap-2 text-base font-bold text-white">
            <Megaphone className="h-4 w-4 text-[#F5C431]" /> Publish Society Announcement
          </h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              publishAnnouncement(society.id, annTitle, annBody);
              setAnnTitle("");
              setAnnBody("");
            }}
            className="space-y-3"
          >
            <input
              required
              value={annTitle}
              onChange={(e) => setAnnTitle(e.target.value)}
              placeholder="Announcement title"
              className="w-full rounded-xl border border-[#262930] bg-[#0B0C0E] px-3.5 py-2 text-xs text-white"
            />
            <textarea
              rows={2}
              required
              value={annBody}
              onChange={(e) => setAnnBody(e.target.value)}
              placeholder="Share bulk deal updates or gate delivery timings..."
              className="w-full rounded-xl border border-[#262930] bg-[#0B0C0E] px-3.5 py-2 text-xs text-white"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-[#10B981] py-2 text-xs font-bold text-[#0B0C0E]"
            >
              Broadcast to Residents
            </button>
          </form>

          <div className="space-y-2 border-t border-[#262930] pt-3">
            {society.announcements.map((a) => (
              <div key={a.id} className="rounded-xl border border-[#262930] bg-[#0B0C0E] p-3 text-xs">
                <div className="font-bold text-white">{a.title}</div>
                <p className="mt-1 text-slate-400">{a.body}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Society Members (Unit level, no private payment exposure) & Gate Deliveries */}
      <div className="grid gap-6 md:grid-cols-2">
        <div className="sb-card p-6 space-y-3">
          <h2 className="flex items-center gap-2 text-sm font-bold text-white">
            <Users className="h-4 w-4 text-[#10B981]" /> Registered Apartment Units (Sample View)
          </h2>
          <div className="grid grid-cols-2 gap-2">
            {societyResidents.map((r) => (
              <div key={r.id} className="rounded-lg border border-[#262930] bg-[#0B0C0E] p-2.5 text-xs">
                <div className="font-semibold text-white">{r.fullName}</div>
                <div className="text-slate-400">Unit: {r.apartmentNumber || "Assigned"}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="sb-card p-6 space-y-3">
          <h2 className="flex items-center gap-2 text-sm font-bold text-white">
            <Truck className="h-4 w-4 text-[#F5C431]" /> Coordinated Delivery Slots
          </h2>
          {societyDeliveries.map((d) => (
            <div key={d.id} className="rounded-lg border border-[#262930] bg-[#0B0C0E] p-3 text-xs flex justify-between">
              <div>
                <div className="font-semibold text-white">Flat {d.apartmentNumber}</div>
                <div className="text-slate-400">ETA: {d.expectedDeliveryDate}</div>
              </div>
              <span className="text-[#10B981] font-semibold">{d.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
