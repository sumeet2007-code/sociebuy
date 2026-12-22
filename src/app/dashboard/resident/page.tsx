"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Building2,
  CreditCard,
  Truck,
  Heart,
  LifeBuoy,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";
import { useSociebuy } from "@/lib/store";
import { formatINR } from "@/lib/groupbuy";

export default function ResidentDashboardPage() {
  const {
    currentUser,
    societies,
    campaigns,
    products,
    interests,
    orders,
    payments,
    deliveries,
    wishlistProductIds,
    tickets,
    payOrderTestMode,
    createSupportTicket,
    updateResidentProfile,
  } = useSociebuy();

  const mySociety = societies.find((s) => s.id === currentUser.societyId) || societies[0];
  const myInterests = interests.filter(
    (i) => i.userId === currentUser.id && i.status !== "withdrawn"
  );
  const myOrders = orders.filter((o) => o.userId === currentUser.id);
  const myPayments = payments.filter((p) => p.userId === currentUser.id);
  const myDeliveries = deliveries.filter((d) => d.userId === currentUser.id);
  const myTickets = tickets.filter((t) => t.userId === currentUser.id);
  const wishlistProducts = products.filter((p) => wishlistProductIds.includes(p.id));

  const potentialSavings = myInterests.reduce((sum, int) => {
    const camp = campaigns.find((c) => c.id === int.campaignId);
    const prod = products.find((p) => p.id === camp?.productId);
    if (!prod) return sum;
    return (
      sum +
      Math.max(0, prod.standardRetailPrice - (camp?.negotiatedOfferPrice || prod.groupOfferPrice)) *
        int.quantity
    );
  }, 0);

  const [subject, setSubject] = useState("");
  const [desc, setDesc] = useState("");
  const [aptEdit, setAptEdit] = useState(currentUser.apartmentNumber || "B-804");

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#10B981]">
            Resident Collective Dashboard
          </span>
          <h1 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
            Welcome, {currentUser.fullName}
          </h1>
          <p className="mt-1 flex items-center gap-2 text-xs text-slate-400">
            <Building2 className="h-3.5 w-3.5 text-[#F5C431]" />
            {mySociety?.name} ({mySociety?.city}) • Unit{" "}
            <strong className="text-white">{currentUser.apartmentNumber || "Unassigned"}</strong>
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/campaigns"
            className="rounded-xl bg-[#10B981] px-4 py-2.5 text-xs font-bold text-[#0B0C0E]"
          >
            Browse Society Deals
          </Link>
          <Link
            href="/societies"
            className="rounded-xl border border-[#262930] bg-[#14161A] px-4 py-2.5 text-xs font-semibold text-white"
          >
            Switch / Join Society
          </Link>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="sb-card p-5">
          <div className="text-xs text-slate-400">Active Group Interests</div>
          <div className="mt-2 text-2xl font-extrabold text-white">{myInterests.length}</div>
        </div>
        <div className="sb-card p-5">
          <div className="text-xs text-slate-400">Est. Potential Savings</div>
          <div className="mt-2 text-2xl font-extrabold text-[#10B981]">
            {formatINR(potentialSavings)}
          </div>
        </div>
        <div className="sb-card p-5">
          <div className="text-xs text-slate-400">Confirmed Orders</div>
          <div className="mt-2 text-2xl font-extrabold text-[#F5C431]">{myOrders.length}</div>
        </div>
        <div className="sb-card p-5">
          <div className="text-xs text-slate-400">Active Deliveries</div>
          <div className="mt-2 text-2xl font-extrabold text-white">{myDeliveries.length}</div>
        </div>
      </div>

      {/* Orders & Server-Verified Payment Section */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 sb-card p-6 space-y-4">
          <h2 className="flex items-center gap-2 text-base font-bold text-white">
            <CreditCard className="h-4 w-4 text-[#10B981]" /> Confirmed Orders &amp; Test-Mode Razorpay Verification
          </h2>
          {myOrders.length === 0 ? (
            <p className="text-xs text-slate-400">
              No confirmed orders yet. Accept a published campaign offer to proceed to checkout.
            </p>
          ) : (
            <div className="space-y-3">
              {myOrders.map((ord) => {
                const prod = products.find((p) => p.id === ord.productId);
                const pay = myPayments.find((p) => p.customerOrderId === ord.id);
                return (
                  <div
                    key={ord.id}
                    className="rounded-xl border border-[#262930] bg-[#0B0C0E] p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold text-white">
                          {prod?.name} ({ord.quantity}x)
                        </div>
                        <div className="text-xs text-slate-400">
                          Order {ord.id} • Unit {ord.apartmentNumber}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-base font-extrabold text-[#F5C431]">
                          {formatINR(ord.finalPayableAmount)}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          Includes ₹{ord.platformFee} fee + ₹{ord.taxAmount} GST
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#262930] pt-3 text-xs">
                      <span
                        className={`inline-flex items-center gap-1 font-semibold ${
                          ord.orderStatus === "confirmed" ? "text-[#10B981]" : "text-amber-300"
                        }`}
                      >
                        {ord.orderStatus === "confirmed" ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <AlertTriangle className="h-3.5 w-3.5" />
                        )}
                        Status: {ord.orderStatus} ({pay?.status})
                      </span>

                      {ord.orderStatus === "awaiting_payment" && (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => payOrderTestMode(ord.id, false)}
                            className="rounded-lg bg-[#10B981] px-3 py-1.5 font-bold text-[#0B0C0E]"
                          >
                            Verify Test Payment
                          </button>
                          <button
                            type="button"
                            onClick={() => payOrderTestMode(ord.id, true)}
                            className="rounded-lg border border-red-500/40 px-3 py-1.5 text-red-300"
                          >
                            Test Failure
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Delivery Tracking */}
        <div className="lg:col-span-5 sb-card p-6 space-y-4">
          <h2 className="flex items-center gap-2 text-base font-bold text-white">
            <Truck className="h-4 w-4 text-[#F5C431]" /> Society Delivery Tracking
          </h2>
          {myDeliveries.length === 0 ? (
            <p className="text-xs text-slate-400">Deliveries appear once payment is server-verified.</p>
          ) : (
            myDeliveries.map((del) => {
              const prod = products.find((p) => p.id === del.productId);
              return (
                <div key={del.id} className="rounded-xl border border-[#262930] bg-[#0B0C0E] p-4 space-y-3">
                  <div className="flex justify-between text-xs">
                    <strong className="text-white">{prod?.name}</strong>
                    <span className="rounded-full bg-[#10B981]/15 px-2.5 py-0.5 font-semibold text-[#10B981]">
                      {del.status}
                    </span>
                  </div>
                  <div className="text-[11px] text-slate-400">
                    ETA: {del.expectedDeliveryDate} • Mode: {del.deliveryMode}
                  </div>
                  <div className="space-y-1.5 border-t border-[#262930] pt-2">
                    {del.events.map((ev, idx) => (
                      <div key={idx} className="text-[11px] text-slate-300">
                        <strong className="text-white">{ev.status}:</strong> {ev.note}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Wishlist, Profile Apt Update & Support */}
      <div className="grid gap-6 md:grid-cols-3">
        <div className="sb-card p-5 space-y-3">
          <h2 className="flex items-center gap-2 text-sm font-bold text-white">
            <Heart className="h-4 w-4 text-[#F5C431]" /> Wishlist ({wishlistProducts.length})
          </h2>
          {wishlistProducts.map((wp) => (
            <Link
              key={wp.id}
              href={`/products/${wp.id}`}
              className="block rounded-xl border border-[#262930] bg-[#0B0C0E] p-3 text-xs hover:border-[#10B981]"
            >
              <div className="font-semibold text-white">{wp.name}</div>
              <div className="text-[#10B981]">{formatINR(wp.groupOfferPrice)}</div>
            </Link>
          ))}
        </div>

        <div className="sb-card p-5 space-y-3">
          <h2 className="text-sm font-bold text-white">Resident Apartment Info</h2>
          <input
            value={aptEdit}
            onChange={(e) => setAptEdit(e.target.value)}
            placeholder="Apartment Number"
            className="w-full rounded-xl border border-[#262930] bg-[#0B0C0E] px-3 py-2 text-xs text-white"
          />
          <button
            type="button"
            onClick={() => updateResidentProfile({ apartmentNumber: aptEdit })}
            className="w-full rounded-xl bg-[#F5C431] py-2 text-xs font-bold text-[#0B0C0E]"
          >
            Update Unit Number
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!subject.trim()) return;
            createSupportTicket(subject, desc);
            setSubject("");
            setDesc("");
          }}
          className="sb-card p-5 space-y-3"
        >
          <h2 className="flex items-center gap-2 text-sm font-bold text-white">
            <LifeBuoy className="h-4 w-4 text-[#10B981]" /> Support ({myTickets.length})
          </h2>
          <input
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Issue subject..."
            className="w-full rounded-xl border border-[#262930] bg-[#0B0C0E] px-3 py-2 text-xs text-white"
          />
          <textarea
            rows={2}
            value={desc}
            onChange={(e) => setDesc(e.target.value)}
            placeholder="Delivery or warranty question..."
            className="w-full rounded-xl border border-[#262930] bg-[#0B0C0E] px-3 py-2 text-xs text-white"
          />
          <button
            type="submit"
            className="w-full rounded-xl border border-[#262930] py-2 text-xs font-semibold text-white hover:border-[#10B981]"
          >
            Submit Support Ticket
          </button>
        </form>
      </div>
    </div>
  );
}
