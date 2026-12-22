"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Users,
  ShieldCheck,
  CheckCircle2,
  XCircle,
  Package,
  CreditCard,
} from "lucide-react";
import { useSociebuy } from "@/lib/store";
import {
  aggregateBulkDemand,
  calculateOfferBreakdown,
  formatINR,
  getCampaignDemandSummary,
} from "@/lib/groupbuy";

function CampaignDetailContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const {
    campaigns,
    societies,
    products,
    vendors,
    interests,
    orders,
    currentUser,
    registerInterest,
    withdrawInterest,
    acceptOfferAndCreateOrder,
    declineOffer,
  } = useSociebuy();

  const campaign = campaigns.find((c) => c.id === params.id);
  const [quantity, setQuantity] = useState(1);

  if (!campaign) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-white">Campaign not found</h1>
        <Link href="/campaigns" className="mt-3 inline-block text-sm text-[#10B981]">
          ← Back to Campaigns
        </Link>
      </div>
    );
  }

  const society = societies.find((s) => s.id === campaign.societyId);
  const product = products.find((p) => p.id === campaign.productId);
  const vendor = vendors.find((v) => v.id === (campaign.vendorId || product?.vendorId));
  const demand = getCampaignDemandSummary(campaign, interests);
  const bulkAgg = aggregateBulkDemand(campaign.id, interests);

  const myInterest = interests.find(
    (i) => i.campaignId === campaign.id && i.userId === currentUser.id
  );
  const myOrder = orders.find(
    (o) =>
      o.campaignId === campaign.id &&
      o.userId === currentUser.id &&
      o.orderStatus !== "cancelled"
  );

  const offer = campaign.offer;
  const breakdown = offer
    ? calculateOfferBreakdown({
        retailPrice: offer.retailPrice,
        negotiatedPrice: offer.negotiatedPrice,
        quantity,
        platformFeePct: offer.platformFeePct,
        gstPct: offer.gstPct,
        deliveryCharge: offer.deliveryCharge,
      })
    : null;

  const handleAccept = async () => {
    const res = await acceptOfferAndCreateOrder(campaign.id, quantity);
    if (res.ok) {
      router.push("/dashboard/resident");
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-6">
      <Link href="/campaigns" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white">
        <ArrowLeft className="h-4 w-4" /> Back to Group Campaigns
      </Link>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Campaign Overview */}
        <div className="lg:col-span-7 sb-card p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-[#F5C431]">
              {society?.name} ({society?.city})
            </span>
            <span className="rounded-full bg-[#10B981]/15 px-3 py-1 text-xs font-semibold text-[#10B981]">
              {campaign.status}
            </span>
          </div>

          <h1 className="text-2xl font-extrabold text-white">{campaign.name}</h1>

          {product && (
            <div className="flex flex-wrap items-center gap-4 rounded-xl border border-[#262930] bg-[#0B0C0E] p-4">
              <img
                src={product.imageUrl}
                alt={product.name}
                className="h-20 w-20 rounded-xl object-cover"
              />
              <div>
                <Link href={`/products/${product.id}`} className="text-sm font-bold text-white hover:text-[#10B981]">
                  {product.name}
                </Link>
                <p className="text-xs text-slate-400">
                  {product.brand} • Model {product.model} • Supplier: {vendor?.businessName}
                </p>
                <div className="mt-1 flex items-baseline gap-2 text-xs">
                  <span className="text-slate-400 line-through">
                    MRP {formatINR(product.standardRetailPrice)}
                  </span>
                  <span className="font-bold text-[#10B981]">
                    Target/Offer {formatINR(campaign.negotiatedOfferPrice || product.groupOfferPrice)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Progress Bar */}
          <div className="space-y-2 rounded-xl border border-[#262930] bg-[#0B0C0E] p-4">
            <div className="flex justify-between text-xs">
              <span className="inline-flex items-center gap-1.5 text-slate-300">
                <Users className="h-4 w-4 text-[#10B981]" />
                Interested residents: <strong className="text-white">{demand.totalInterested}</strong> / Target:{" "}
                <strong className="text-white">{campaign.targetBuyers}</strong>
              </span>
              <span className="font-extrabold text-[#10B981]">{demand.progressPct}%</span>
            </div>
            <div className="h-3 w-full overflow-hidden rounded-full bg-[#262930]">
              <div
                className="h-full bg-[#10B981] transition-all duration-300"
                style={{ width: `${demand.progressPct}%` }}
              />
            </div>
            <div className="flex justify-between text-[11px] text-slate-400">
              <span>MOQ: {campaign.minOrderQuantity} units</span>
              <span>Estimated Delivery: {campaign.deliveryEstimate}</span>
            </div>
          </div>

          {/* Non-binding Demand Aggregation Preview */}
          <div className="space-y-2">
            <h2 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
              <Package className="h-3.5 w-3.5 text-[#F5C431]" /> Society Aggregated Unit Breakdown (Live)
            </h2>
            {bulkAgg.breakdown.length === 0 ? (
              <p className="text-xs text-slate-400">Be the first resident unit in this batch.</p>
            ) : (
              <div className="space-y-1.5">
                {bulkAgg.breakdown.map((b) => (
                  <div
                    key={b.userId}
                    className="flex items-center justify-between rounded-lg border border-[#262930] bg-[#0B0C0E] px-3 py-2 text-xs"
                  >
                    <span className="text-slate-300">{b.residentLabel}</span>
                    <span className="font-semibold text-white">
                      {b.quantity} unit(s) •{" "}
                      <span className="text-[#10B981]">{b.status}</span>
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Action Panel: Interest Stage vs Offer Published Stage */}
        <div className="lg:col-span-5 space-y-5">
          {/* Step 1: Non-binding Interest */}
          <div className="sb-card p-6 space-y-4">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#10B981]">
              <ShieldCheck className="h-4 w-4" /> Step 1: Non-Binding Interest (₹0 Due Now)
            </div>

            <div>
              <label className="text-xs text-slate-400">Units Needed for Apartment</label>
              <input
                type="number"
                min={1}
                max={10}
                value={quantity}
                onChange={(e) => setQuantity(Math.max(1, Number(e.target.value)))}
                className="mt-1 w-full rounded-xl border border-[#262930] bg-[#0B0C0E] px-3.5 py-2 text-sm text-white focus:border-[#10B981] focus:outline-none"
              />
            </div>

            {myInterest?.status === "interested" ? (
              <div className="space-y-2">
                <div className="rounded-xl border border-[#10B981]/30 bg-[#10B981]/10 p-3 text-xs text-[#10B981]">
                  You registered interest for <strong>{myInterest.quantity} unit(s)</strong>. You will NOT be charged unless you explicitly accept a final negotiated offer.
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => registerInterest(campaign.id, quantity)}
                    className="flex-1 rounded-xl border border-[#262930] py-2 text-xs font-semibold text-white hover:border-[#10B981]"
                  >
                    Update Qty
                  </button>
                  <button
                    type="button"
                    onClick={() => withdrawInterest(campaign.id)}
                    className="flex-1 rounded-xl border border-red-500/40 py-2 text-xs font-semibold text-red-300 hover:bg-red-500/10"
                  >
                    Withdraw Interest
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => registerInterest(campaign.id, quantity)}
                className="w-full rounded-xl bg-[#10B981] py-3 text-sm font-bold text-[#0B0C0E] hover:bg-emerald-400"
              >
                Register Non-Binding Interest ({quantity} unit)
              </button>
            )}
          </div>

          {/* Step 2: Final Offer Acceptance & Checkout Breakdown */}
          {offer && breakdown && (
            <div className="sb-card border-[#F5C431]/40 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-[#F5C431]">
                  Final Negotiated Offer Published
                </span>
                <CreditCard className="h-4 w-4 text-[#F5C431]" />
              </div>

              <div className="space-y-2 rounded-xl border border-[#262930] bg-[#0B0C0E] p-4 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Documented Retail MRP ({quantity}x)</span>
                  <span className="text-slate-300 line-through">{formatINR(breakdown.retailTotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Negotiated Group Price</span>
                  <span className="font-bold text-white">{formatINR(breakdown.negotiatedSubtotal)}</span>
                </div>
                <div className="flex justify-between text-[#10B981]">
                  <span>Estimated Savings</span>
                  <span className="font-bold">−{formatINR(breakdown.estimatedSavings)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Platform Fee ({breakdown.platformFeePct}%)</span>
                  <span className="text-white">{formatINR(breakdown.platformFeeAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">GST on Platform Fee ({breakdown.gstPct}%)</span>
                  <span className="text-white">{formatINR(breakdown.gstAmount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Delivery Charges</span>
                  <span className="text-white">
                    {breakdown.deliveryCharge === 0 ? "Free (Society Batch)" : formatINR(breakdown.deliveryCharge)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-[#262930] pt-2 text-sm font-extrabold">
                  <span className="text-white">Final Payable Amount</span>
                  <span className="text-[#F5C431]">{formatINR(breakdown.finalPayableAmount)}</span>
                </div>
              </div>

              <div className="text-[11px] text-slate-400 space-y-1">
                <div>Warranty: {offer.warrantyTerms}</div>
                <div>Delivery: {offer.deliveryTerms}</div>
              </div>

              {myOrder ? (
                <Link
                  href="/dashboard/resident"
                  className="block w-full rounded-xl bg-[#F5C431] py-2.5 text-center text-xs font-bold text-[#0B0C0E]"
                >
                  Order Created ({myOrder.orderStatus}) — Pay / Track in Dashboard →
                </Link>
              ) : (
                <div className="flex gap-2.5">
                  <button
                    type="button"
                    onClick={() => declineOffer(campaign.id)}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl border border-[#262930] py-2.5 text-xs font-semibold text-slate-300 hover:border-red-400"
                  >
                    <XCircle className="h-3.5 w-3.5" /> Decline
                  </button>
                  <button
                    type="button"
                    onClick={handleAccept}
                    className="inline-flex flex-1 items-center justify-center gap-1 rounded-xl bg-[#10B981] py-2.5 text-xs font-bold text-[#0B0C0E] hover:bg-emerald-400"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Accept &amp; Checkout
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default function CampaignDetailPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-slate-400">Loading campaign...</div>}>
      <CampaignDetailContent />
    </Suspense>
  );
}
