"use client";

import React, { useMemo, useState } from "react";
import {
  ShieldCheck,
  Building2,
  Users,
  ShoppingBag,
  IndianRupee,
  FileText,
  Truck,
  History,
  CheckCircle2,
  XCircle,
  Plus,
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { useSociebuy } from "@/lib/store";
import {
  aggregateBulkDemand,
  evaluateQuotations,
  formatINR,
  getCampaignDemandSummary,
} from "@/lib/groupbuy";
import { ILLUSTRATIVE_BENCHMARK } from "@/data/seedData";
import { DeliveryStatus } from "@/types";

export default function PlatformAdminPage() {
  const {
    societies,
    users,
    vendors,
    products,
    campaigns,
    interests,
    quotations,
    bulkOrders,
    orders,
    payments,
    deliveries,
    tickets,
    auditLogs,
    defaultPlatformFeePct,
    verifySociety,
    verifyVendor,
    createCampaign,
    recordNegotiation,
    approveQuotationAndPublishOffer,
    createBulkOrderFromCampaign,
    refundPayment,
    updateDeliveryStatus,
    setDefaultPlatformFeePct,
    toggleProductApproval,
    resolveSupportTicket,
  } = useSociebuy();

  const [tab, setTab] = useState<
    "overview" | "societies" | "campaigns" | "quotations" | "orders" | "audit"
  >("overview");

  // New Campaign form state
  const [cName, setCName] = useState("");
  const [cSocietyId, setCSocietyId] = useState(societies[0]?.id || "");
  const [cProductId, setCProductId] = useState(products[0]?.id || "");
  const [cTarget, setCTarget] = useState(40);
  const [cMoq, setCMoq] = useState(20);
  const [cEndDate, setCEndDate] = useState("2027-01-15");

  // Negotiation note state per quote
  const [negPrice, setNegPrice] = useState<Record<string, number>>({});
  const [negNote, setNegNote] = useState<Record<string, string>>({});
  const [feeInput, setFeeInput] = useState(String(defaultPlatformFeePct));

  const totalResidents = users.filter((u) => u.role === "resident").length;
  const totalInterested = campaigns.reduce(
    (s, c) => s + getCampaignDemandSummary(c, interests).totalInterested,
    0
  );
  const confirmedOrders = orders.filter((o) => o.orderStatus === "confirmed");
  const pendingQuotes = quotations.filter(
    (q) => q.status === "submitted" || q.status === "negotiating"
  ).length;
  const pendingPayments = payments.filter((p) => p.status === "initiated").length;
  const deliveredCount = deliveries.filter((d) => d.status === "Delivered").length;
  const deliveryRate =
    deliveries.length > 0 ? Math.round((deliveredCount / deliveries.length) * 100) : 0;

  const totalConfirmedValue = confirmedOrders.reduce((s, o) => s + o.finalPayableAmount, 0);
  const confirmedFeeRevenue = confirmedOrders.reduce((s, o) => s + o.platformFee, 0);

  const societySalesChart = useMemo(() => {
    return societies.map((soc) => {
      const demandUnits = campaigns
        .filter((c) => c.societyId === soc.id)
        .reduce((s, c) => s + getCampaignDemandSummary(c, interests).totalInterested, 0);
      return {
        name: soc.name.split(" ")[0],
        residents: soc.registeredResidentsCount,
        demandUnits,
      };
    });
  }, [societies, campaigns, interests]);

  // Group quotations by campaign for comparison
  const quoteCampaignIds = Array.from(new Set(quotations.map((q) => q.campaignId)));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#F5C431]">
            <ShieldCheck className="h-3.5 w-3.5" /> Protected Platform Governance
          </span>
          <h1 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
            SOCIEBUY Platform Admin Dashboard
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Verify societies &amp; vendors, aggregate bulk demand, compare supplier quotes, verify payments, and audit every change.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-xl border border-[#262930] bg-[#14161A] p-2 text-xs">
          <span className="text-slate-400">Platform Fee %:</span>
          <input
            type="number"
            step="0.1"
            min="0"
            max="25"
            value={feeInput}
            onChange={(e) => setFeeInput(e.target.value)}
            className="w-16 rounded-lg border border-[#262930] bg-[#0B0C0E] px-2 py-1 text-white"
          />
          <button
            type="button"
            onClick={() => setDefaultPlatformFeePct(Number(feeInput))}
            className="rounded-lg bg-[#10B981] px-3 py-1 font-bold text-[#0B0C0E]"
          >
            Save
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: "Total Societies", value: societies.length, icon: Building2 },
          { label: "Demo Residents", value: totalResidents, icon: Users },
          { label: "Active Campaigns", value: campaigns.length, icon: ShoppingBag },
          { label: "Interested Buyers", value: totalInterested, icon: Users },
          { label: "Confirmed Orders", value: confirmedOrders.length, icon: CheckCircle2 },
          { label: "Live Order Value", value: formatINR(totalConfirmedValue), icon: IndianRupee },
          { label: "Live Fee Revenue", value: formatINR(confirmedFeeRevenue), icon: IndianRupee },
          { label: "Pending Quotes", value: pendingQuotes, icon: FileText },
          { label: "Pending Payments", value: pendingPayments, icon: IndianRupee },
          { label: "Delivery Rate", value: `${deliveryRate}%`, icon: Truck },
        ].map((k) => (
          <div key={k.label} className="sb-card p-4">
            <div className="flex items-center justify-between text-[11px] text-slate-400">
              <span>{k.label}</span>
              <k.icon className="h-3.5 w-3.5 text-[#10B981]" />
            </div>
            <div className="mt-1.5 text-xl font-extrabold text-white">{k.value}</div>
          </div>
        ))}
      </div>

      {/* Illustrative Benchmark Banner */}
      <div className="sb-card border-[#F5C431]/30 p-4 text-xs text-slate-300 flex flex-wrap items-center justify-between gap-2">
        <span>
          <strong className="text-[#F5C431]">{ILLUSTRATIVE_BENCHMARK.label}:</strong>{" "}
          200 families × ₹2L avg = <strong>₹4 Crore</strong> total transaction value •{" "}
          {defaultPlatformFeePct}% fee ={" "}
          <strong>{formatINR((40000000 * defaultPlatformFeePct) / 100)}</strong> illustrative gross revenue.
        </span>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#262930] pb-3">
        {(
          [
            { id: "overview", label: "Analytics & Tickets" },
            { id: "societies", label: "Societies & Vendors" },
            { id: "campaigns", label: "Campaigns & Bulk Demand" },
            { id: "quotations", label: "Quotations & Negotiation" },
            { id: "orders", label: "Orders, Payments & Delivery" },
            { id: "audit", label: "Audit Logs" },
          ] as const
        ).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
              tab === t.id
                ? "bg-[#10B981] text-[#0B0C0E]"
                : "border border-[#262930] bg-[#14161A] text-slate-300 hover:text-white"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab 1: Overview Analytics + Support Tickets */}
      {tab === "overview" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-7 sb-card p-6 space-y-4">
            <h2 className="text-base font-bold text-white">
              Society Residents vs Aggregated Campaign Demand (Demo)
            </h2>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={societySalesChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#262930" />
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} />
                  <YAxis stroke="#94a3b8" fontSize={12} />
                  <Tooltip
                    contentStyle={{ backgroundColor: "#14161A", borderColor: "#262930", color: "#fff" }}
                  />
                  <Bar dataKey="residents" name="Registered Residents" fill="#10B981" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="demandUnits" name="Interested Units" fill="#F5C431" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="lg:col-span-5 sb-card p-6 space-y-4">
            <h2 className="text-base font-bold text-white">Support Tickets ({tickets.length})</h2>
            <div className="space-y-3">
              {tickets.map((t) => (
                <div key={t.id} className="rounded-xl border border-[#262930] bg-[#0B0C0E] p-4 text-xs space-y-2">
                  <div className="flex justify-between">
                    <strong className="text-white">{t.subject}</strong>
                    <span className="text-[#F5C431] uppercase">{t.status}</span>
                  </div>
                  <p className="text-slate-400">{t.description}</p>
                  {t.status !== "resolved" && (
                    <button
                      type="button"
                      onClick={() => resolveSupportTicket(t.id)}
                      className="rounded-lg bg-[#10B981] px-3 py-1 font-bold text-[#0B0C0E]"
                    >
                      Mark Resolved
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Societies, Vendors & Products */}
      {tab === "societies" && (
        <div className="space-y-6">
          <div className="sb-card p-6 space-y-3">
            <h2 className="text-base font-bold text-white">Societies Verification Queue</h2>
            {societies.map((s) => (
              <div key={s.id} className="rounded-xl border border-[#262930] bg-[#0B0C0E] p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-bold text-white">{s.name} ({s.city})</div>
                  <div className="text-slate-400">
                    Builder: {s.builderName} • Code: {s.societyCode || "None"} • Status:{" "}
                    <strong className="text-[#F5C431]">{s.verificationStatus}</strong>
                  </div>
                </div>
                <div className="flex gap-2">
                  {s.verificationStatus !== "verified" && (
                    <button type="button" onClick={() => verifySociety(s.id, "verified")} className="rounded-lg bg-[#10B981] px-3 py-1.5 font-bold text-[#0B0C0E]">
                      Approve &amp; Generate Code
                    </button>
                  )}
                  {s.verificationStatus !== "rejected" && (
                    <button type="button" onClick={() => verifySociety(s.id, "rejected")} className="rounded-lg border border-red-500/40 px-3 py-1.5 text-red-300">
                      Reject
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="sb-card p-6 space-y-3">
            <h2 className="text-base font-bold text-white">Vendor KYC Verification ({vendors.length})</h2>
            {vendors.map((v) => (
              <div key={v.id} className="rounded-xl border border-[#262930] bg-[#0B0C0E] p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-bold text-white">{v.businessName}</div>
                  <div className="text-slate-400">
                    GSTIN: {v.gstin} • {v.city} • Doc: {v.documentName || "Pending"} •{" "}
                    <strong className="text-[#F5C431]">{v.verificationStatus}</strong>
                  </div>
                </div>
                <div className="flex gap-2">
                  {v.verificationStatus !== "verified" && (
                    <button type="button" onClick={() => verifyVendor(v.id, "verified")} className="inline-flex items-center gap-1 rounded-lg bg-[#10B981] px-3 py-1.5 font-bold text-[#0B0C0E]">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Verify Vendor
                    </button>
                  )}
                  {v.verificationStatus !== "rejected" && (
                    <button type="button" onClick={() => verifyVendor(v.id, "rejected")} className="inline-flex items-center gap-1 rounded-lg border border-red-500/40 px-3 py-1.5 text-red-300">
                      <XCircle className="h-3.5 w-3.5" /> Reject
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="sb-card p-6 space-y-3">
            <h2 className="text-base font-bold text-white">Product Catalog Moderation</h2>
            <div className="grid gap-2 sm:grid-cols-2">
              {products.slice(0, 8).map((p) => (
                <div key={p.id} className="rounded-lg border border-[#262930] bg-[#0B0C0E] p-3 flex items-center justify-between text-xs">
                  <span className="text-white">{p.name}</span>
                  <button
                    type="button"
                    onClick={() => toggleProductApproval(p.id)}
                    className={`rounded-md px-2.5 py-1 font-semibold ${
                      p.isApproved ? "bg-[#10B981]/15 text-[#10B981]" : "bg-red-500/15 text-red-300"
                    }`}
                  >
                    {p.isApproved ? "Approved" : "Hidden"}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Tab 3: Create Campaigns & Bulk Demand Conversion */}
      {tab === "campaigns" && (
        <div className="space-y-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              createCampaign({
                name: cName,
                societyId: cSocietyId,
                productId: cProductId,
                targetBuyers: cTarget,
                minOrderQuantity: cMoq,
                endDate: cEndDate,
                deliveryEstimate: "10 Days post PO",
              });
              setCName("");
            }}
            className="sb-card p-6 grid gap-3 sm:grid-cols-3"
          >
            <h2 className="sm:col-span-3 flex items-center gap-2 text-base font-bold text-white">
              <Plus className="h-4 w-4 text-[#10B981]" /> Launch New Society Group-Buy Campaign
            </h2>
            <input
              required
              placeholder="Campaign Name"
              value={cName}
              onChange={(e) => setCName(e.target.value)}
              className="rounded-xl border border-[#262930] bg-[#0B0C0E] px-3 py-2 text-xs text-white"
            />
            <select value={cSocietyId} onChange={(e) => setCSocietyId(e.target.value)} className="rounded-xl border border-[#262930] bg-[#0B0C0E] px-3 py-2 text-xs text-white">
              {societies.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
            <select value={cProductId} onChange={(e) => setCProductId(e.target.value)} className="rounded-xl border border-[#262930] bg-[#0B0C0E] px-3 py-2 text-xs text-white">
              {products.map((p) => (
                <option key={p.id} value={p.id}>{p.name}</option>
              ))}
            </select>
            <input type="number" placeholder="Target Buyers" value={cTarget} onChange={(e) => setCTarget(Number(e.target.value))} className="rounded-xl border border-[#262930] bg-[#0B0C0E] px-3 py-2 text-xs text-white" />
            <input type="number" placeholder="MOQ" value={cMoq} onChange={(e) => setCMoq(Number(e.target.value))} className="rounded-xl border border-[#262930] bg-[#0B0C0E] px-3 py-2 text-xs text-white" />
            <input type="date" value={cEndDate} onChange={(e) => setCEndDate(e.target.value)} className="rounded-xl border border-[#262930] bg-[#0B0C0E] px-3 py-2 text-xs text-white" />
            <button type="submit" className="sm:col-span-3 rounded-xl bg-[#10B981] py-2.5 text-xs font-bold text-[#0B0C0E]">
              Create Campaign
            </button>
          </form>

          <div className="sb-card p-6 space-y-4">
            <h2 className="text-base font-bold text-white">Campaign Demand Aggregation &amp; Bulk PO Conversion</h2>
            {campaigns.map((camp) => {
              const demand = getCampaignDemandSummary(camp, interests);
              const agg = aggregateBulkDemand(camp.id, interests);
              return (
                <div key={camp.id} className="rounded-xl border border-[#262930] bg-[#0B0C0E] p-4 flex flex-wrap items-center justify-between gap-4 text-xs">
                  <div>
                    <div className="font-bold text-white">{camp.name}</div>
                    <div className="text-slate-400">
                      Status: <strong className="text-[#F5C431]">{camp.status}</strong> • Pool Demand:{" "}
                      {demand.totalInterested}/{camp.targetBuyers} • User Units Logged: {agg.totalUnits}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => createBulkOrderFromCampaign(camp.id)}
                    className="rounded-xl bg-[#F5C431] px-4 py-2 font-bold text-[#0B0C0E]"
                  >
                    Convert to Bulk PO
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 4: Side-by-Side Quotation Comparison & Negotiation */}
      {tab === "quotations" && (
        <div className="space-y-6">
          {quoteCampaignIds.map((cid) => {
            const camp = campaigns.find((c) => c.id === cid);
            const campQuotes = quotations.filter((q) => q.campaignId === cid);
            const highlights = evaluateQuotations(campQuotes);

            return (
              <div key={cid} className="sb-card p-6 space-y-4">
                <div>
                  <h2 className="text-base font-bold text-white">
                    Side-by-Side Quotations: {camp?.name}
                  </h2>
                  <p className="text-xs text-slate-400">
                    Lowest quote is highlighted without auto-selection — Platform Admin approves the best overall offer.
                  </p>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                  {campQuotes.map((q) => {
                    const v = vendors.find((vn) => vn.id === q.vendorId);
                    const totalLanded = q.unitPrice * q.quantity + q.deliveryCharges;
                    const badges: string[] = [];
                    if (highlights.lowestQuotationId === q.id) badges.push("Lowest Price");
                    if (highlights.bestDeliveryId === q.id) badges.push("Best Delivery");
                    if (highlights.bestWarrantyId === q.id) badges.push("Best Warranty");
                    if (highlights.bestOverallId === q.id) badges.push("Best Overall Offer");

                    return (
                      <div key={q.id} className="rounded-xl border border-[#262930] bg-[#0B0C0E] p-4 flex flex-col justify-between gap-4 text-xs">
                        <div className="space-y-2">
                          <div className="flex flex-wrap gap-1">
                            {badges.map((b) => (
                              <span key={b} className="rounded-full bg-[#F5C431]/15 px-2 py-0.5 text-[10px] font-bold text-[#F5C431]">
                                {b}
                              </span>
                            ))}
                          </div>
                          <div className="text-sm font-bold text-white">{v?.businessName}</div>
                          <div className="text-slate-400">Model {q.productModel} • Qty {q.quantity}</div>
                          <div className="text-lg font-extrabold text-[#10B981]">
                            {formatINR(q.unitPrice)} / unit
                          </div>
                          <div className="space-y-0.5 text-slate-300">
                            <div>Total + Delivery: {formatINR(totalLanded)} (+{q.taxPct}% GST)</div>
                            <div>Delivery: {q.deliveryDays} days • Warranty: {q.warrantyMonths} mos</div>
                            <div>Terms: {q.paymentTerms}</div>
                            <div>Status: <strong className="text-white">{q.status}</strong></div>
                          </div>

                          {q.negotiationHistory.length > 0 && (
                            <div className="border-t border-[#262930] pt-2 text-[11px] text-slate-400">
                              Latest: {q.negotiationHistory[q.negotiationHistory.length - 1].note} (
                              {formatINR(q.negotiationHistory[q.negotiationHistory.length - 1].revisedUnitPrice)})
                            </div>
                          )}
                        </div>

                        <div className="space-y-2 border-t border-[#262930] pt-3">
                          <div className="flex gap-1.5">
                            <input
                              type="number"
                              placeholder="Revise ₹"
                              value={negPrice[q.id] ?? q.unitPrice}
                              onChange={(e) => setNegPrice({ ...negPrice, [q.id]: Number(e.target.value) })}
                              className="w-24 rounded-lg border border-[#262930] bg-[#14161A] px-2 py-1 text-white"
                            />
                            <input
                              placeholder="Negotiation note"
                              value={negNote[q.id] ?? ""}
                              onChange={(e) => setNegNote({ ...negNote, [q.id]: e.target.value })}
                              className="flex-1 rounded-lg border border-[#262930] bg-[#14161A] px-2 py-1 text-white"
                            />
                          </div>
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() =>
                                recordNegotiation(
                                  q.id,
                                  negPrice[q.id] ?? q.unitPrice,
                                  negNote[q.id] || "Negotiated counter-offer"
                                )
                              }
                              className="flex-1 rounded-lg border border-[#262930] py-1.5 font-semibold text-white hover:border-[#F5C431]"
                            >
                              Record Counter
                            </button>
                            <button
                              type="button"
                              onClick={() => approveQuotationAndPublishOffer(q.id)}
                              className="flex-1 rounded-lg bg-[#10B981] py-1.5 font-bold text-[#0B0C0E]"
                            >
                              Approve &amp; Publish
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Tab 5: Orders, Payments/Refunds & Deliveries */}
      {tab === "orders" && (
        <div className="space-y-6">
          <div className="sb-card p-6 space-y-3">
            <h2 className="text-base font-bold text-white">Payments &amp; Refunds ({payments.length})</h2>
            {payments.map((p) => (
              <div key={p.id} className="rounded-xl border border-[#262930] bg-[#0B0C0E] p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-bold text-white">
                    {p.providerOrderRef} • {formatINR(p.amount)}
                  </div>
                  <div className="text-slate-400">
                    Order {p.customerOrderId} • Status: <strong className="text-[#10B981]">{p.status}</strong>
                  </div>
                </div>
                {p.status === "verified_paid" && (
                  <button
                    type="button"
                    onClick={() => refundPayment(p.id, "Admin refund issued")}
                    className="rounded-lg border border-red-500/40 px-3 py-1.5 text-red-300"
                  >
                    Process Refund
                  </button>
                )}
              </div>
            ))}
          </div>

          <div className="sb-card p-6 space-y-3">
            <h2 className="text-base font-bold text-white">
              Bulk Purchase Orders ({bulkOrders.length}) &amp; Deliveries ({deliveries.length})
            </h2>
            {deliveries.map((d) => (
              <div key={d.id} className="rounded-xl border border-[#262930] bg-[#0B0C0E] p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-bold text-white">{d.residentName} • Unit {d.apartmentNumber}</div>
                  <div className="text-slate-400">ETA {d.expectedDeliveryDate}</div>
                </div>
                <select
                  value={d.status}
                  onChange={(e) =>
                    updateDeliveryStatus(d.id, e.target.value as DeliveryStatus, "Admin updated delivery milestone")
                  }
                  className="rounded-lg border border-[#262930] bg-[#14161A] px-3 py-1.5 text-xs text-white"
                >
                  {["Order confirmed", "Processing", "Packed", "Dispatched", "Out for delivery", "Delivered", "Delivery issue", "Cancelled"].map((st) => (
                    <option key={st} value={st}>{st}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 6: Audit Logs */}
      {tab === "audit" && (
        <div className="sb-card p-6 space-y-3">
          <h2 className="flex items-center gap-2 text-base font-bold text-white">
            <History className="h-4 w-4 text-[#F5C431]" /> Immutable Admin &amp; Financial Audit Trail
          </h2>
          {auditLogs.map((a) => (
            <div key={a.id} className="rounded-xl border border-[#262930] bg-[#0B0C0E] p-3.5 text-xs flex flex-wrap justify-between gap-2">
              <div>
                <span className="font-bold text-[#10B981]">{a.action}</span>{" "}
                <span className="text-slate-400">({a.entityType}:{a.entityId})</span>
                <div className="mt-1 text-white">{a.summary}</div>
              </div>
              <div className="text-right text-slate-400">
                <div>{a.actorName}</div>
                <div>{new Date(a.createdAt).toLocaleString("en-IN")}</div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
