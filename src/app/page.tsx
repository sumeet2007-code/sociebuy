"use client";

import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Users,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  HelpCircle,
} from "lucide-react";
import { useSociebuy } from "@/lib/store";
import { formatINR, getCampaignDemandSummary } from "@/lib/groupbuy";
import { ILLUSTRATIVE_BENCHMARK } from "@/data/seedData";
import { ProductCategoryName } from "@/types";

const CATEGORIES: ProductCategoryName[] = [
  "Refrigerators",
  "Washing machines",
  "Televisions",
  "Air conditioners",
  "Furniture",
  "Kitchen appliances",
  "Electronics",
  "Home essentials",
];

export default function HomePage() {
  const { campaigns, societies, products, interests, defaultPlatformFeePct } = useSociebuy();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 space-y-20">
      {/* Hero */}
      <section className="grid gap-10 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-7 space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-[#10B981]/30 bg-[#10B981]/10 px-3.5 py-1.5 text-xs font-semibold text-[#10B981]">
            <Sparkles className="h-3.5 w-3.5" /> ONE SOCIETY + MANY BUYERS = BULK POWER
          </span>

          <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.08]">
            Your entire society deserves a{" "}
            <span className="text-[#10B981]">better deal.</span>
          </h1>

          <p className="max-w-2xl text-base text-slate-300 sm:text-lg leading-relaxed">
            Bring your neighbours together, unlock bulk discounts and shop smarter for your new home.
          </p>

          <div className="flex flex-wrap gap-3.5">
            <Link
              href="/campaigns"
              className="inline-flex items-center gap-2 rounded-xl bg-[#10B981] px-6 py-3.5 text-sm font-bold text-[#0B0C0E] hover:bg-emerald-400"
            >
              Explore Group Deals <ArrowRight className="h-4 w-4" />
            </Link>
            <Link
              href="/societies"
              className="inline-flex items-center gap-2 rounded-xl border border-[#262930] bg-[#14161A] px-6 py-3.5 text-sm font-semibold text-white hover:border-[#F5C431]"
            >
              Register Your Society
            </Link>
          </div>

          <div className="inline-flex items-center gap-2 rounded-xl border border-[#262930] bg-[#14161A] px-3.5 py-2 text-xs text-slate-400">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#F5C431]" />
            Registering interest costs ₹0 — orders confirm only when you approve the final negotiated offer.
          </div>
        </div>

        {/* Live Featured Society Progress Card */}
        <div className="lg:col-span-5 sb-card p-6 space-y-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[#F5C431]">
              Featured Live Society Campaign
            </span>
            <span className="rounded-full bg-[#10B981]/15 px-2.5 py-0.5 text-[11px] font-semibold text-[#10B981]">
              Active Demo
            </span>
          </div>

          {(() => {
            const featured = campaigns[0];
            const soc = societies.find((s) => s.id === featured?.societyId);
            const prod = products.find((p) => p.id === featured?.productId);
            const demand = featured
              ? getCampaignDemandSummary(featured, interests)
              : null;
            if (!featured || !soc || !prod || !demand) return null;

            return (
              <div className="space-y-4">
                <div>
                  <div className="text-xs text-slate-400">
                    Society: <strong className="text-white">{soc.name}</strong> ({soc.city})
                  </div>
                  <h2 className="mt-1 text-lg font-bold text-white">{prod.name}</h2>
                </div>

                <div className="space-y-2 rounded-xl border border-[#262930] bg-[#0B0C0E] p-4">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">
                      Interested residents:{" "}
                      <strong className="text-white">
                        {demand.totalInterested} / {featured.targetBuyers}
                      </strong>
                    </span>
                    <span className="font-bold text-[#10B981]">{demand.progressPct}%</span>
                  </div>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#262930]">
                    <div
                      className="h-full rounded-full bg-[#10B981]"
                      style={{ width: `${demand.progressPct}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <div>
                    <span className="text-slate-400 line-through">
                      {formatINR(prod.standardRetailPrice)}
                    </span>
                    <span className="ml-2 text-lg font-extrabold text-[#F5C431]">
                      {formatINR(featured.negotiatedOfferPrice || prod.groupOfferPrice)}
                    </span>
                  </div>
                  <Link
                    href={`/campaigns/${featured.id}`}
                    className="rounded-xl bg-[#10B981] px-4 py-2 text-xs font-bold text-[#0B0C0E]"
                  >
                    Join Campaign →
                  </Link>
                </div>
              </div>
            );
          })()}
        </div>
      </section>

      {/* Popular Categories */}
      <section className="space-y-6">
        <div className="flex items-end justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[#10B981]">
              New-Home Essentials
            </span>
            <h2 className="mt-1 text-2xl font-bold text-white">Popular Categories</h2>
          </div>
          <Link href="/marketplace" className="text-xs font-semibold text-[#10B981] hover:underline">
            Browse 30+ Products →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {CATEGORIES.map((cat) => (
            <Link
              key={cat}
              href={`/marketplace?category=${encodeURIComponent(cat)}`}
              className="sb-card p-4 text-sm font-semibold text-white transition hover:border-[#10B981]"
            >
              {cat}
            </Link>
          ))}
        </div>
      </section>

      {/* Featured Society Campaigns */}
      <section className="space-y-6">
        <div className="flex items-end justify-between">
          <h2 className="text-2xl font-bold text-white">Featured Society Campaigns</h2>
          <Link href="/campaigns" className="text-xs font-semibold text-[#10B981] hover:underline">
            View All Campaigns →
          </Link>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {campaigns.slice(0, 3).map((camp) => {
            const soc = societies.find((s) => s.id === camp.societyId);
            const prod = products.find((p) => p.id === camp.productId);
            const d = getCampaignDemandSummary(camp, interests);
            return (
              <div key={camp.id} className="sb-card p-5 flex flex-col justify-between gap-4">
                <div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-semibold text-[#F5C431]">{soc?.name}</span>
                    <span className="rounded-full border border-[#262930] px-2 py-0.5 text-slate-300">
                      {camp.status}
                    </span>
                  </div>
                  <h3 className="mt-2 text-base font-bold text-white">{camp.name}</h3>
                  <p className="mt-1 text-xs text-slate-400">
                    {prod?.brand} • {prod?.model}
                  </p>
                  <div className="mt-4 space-y-1.5">
                    <div className="flex justify-between text-xs">
                      <span className="text-slate-400">
                        {d.totalInterested} / {camp.targetBuyers} apartments
                      </span>
                      <span className="font-bold text-[#10B981]">{d.progressPct}%</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-[#262930]">
                      <div className="h-full bg-[#10B981]" style={{ width: `${d.progressPct}%` }} />
                    </div>
                  </div>
                </div>

                <Link
                  href={`/campaigns/${camp.id}`}
                  className="inline-flex items-center justify-between rounded-xl border border-[#262930] bg-[#0B0C0E] px-3.5 py-2 text-xs font-semibold text-white hover:border-[#10B981]"
                >
                  <span>Est. {formatINR(camp.negotiatedOfferPrice || prod?.groupOfferPrice || 0)}</span>
                  <span className="text-[#10B981]">Details →</span>
                </Link>
              </div>
            );
          })}
        </div>
      </section>

      {/* Illustrative Scale & Configurable Fee Disclosure */}
      <section className="sb-card p-6 sm:p-8 grid gap-6 md:grid-cols-12 items-center">
        <div className="md:col-span-7 space-y-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#F5C431]">
            <Users className="h-3.5 w-3.5" /> {ILLUSTRATIVE_BENCHMARK.label}
          </span>
          <h2 className="text-2xl font-bold text-white">
            How Collective Bargaining &amp; Configurable Fees Work
          </h2>
          <p className="text-sm text-slate-300 leading-relaxed">
            Example illustration: When <strong>200 families</strong> in a newly handed-over society purchase an average of{" "}
            <strong>₹2,00,000</strong> in move-in appliances and furniture together, that equals{" "}
            <strong>₹4 Crore</strong> in combined demand. With the current configurable platform fee of{" "}
            <strong className="text-[#10B981]">{defaultPlatformFeePct}%</strong>, illustrative gross platform revenue is{" "}
            <strong>₹10 Lakh</strong> — always shown upfront before confirmation.
          </p>
          <p className="text-xs text-slate-400">
            Note: Figures above are hypothetical unit-economics examples, not audited actual company revenue.
          </p>
        </div>

        <div className="md:col-span-5 grid grid-cols-2 gap-3">
          <div className="rounded-xl border border-[#262930] bg-[#0B0C0E] p-4">
            <div className="text-xs text-slate-400">Sample Families</div>
            <div className="mt-1 text-xl font-extrabold text-white">200</div>
          </div>
          <div className="rounded-xl border border-[#262930] bg-[#0B0C0E] p-4">
            <div className="text-xs text-slate-400">Illustrative GMV</div>
            <div className="mt-1 text-xl font-extrabold text-[#10B981]">₹4 Cr</div>
          </div>
          <div className="rounded-xl border border-[#262930] bg-[#0B0C0E] p-4">
            <div className="text-xs text-slate-400">Platform Fee</div>
            <div className="mt-1 text-xl font-extrabold text-[#F5C431]">{defaultPlatformFeePct}%</div>
          </div>
          <div className="rounded-xl border border-[#262930] bg-[#0B0C0E] p-4">
            <div className="text-xs text-slate-400">Illustrative Fee</div>
            <div className="mt-1 text-xl font-extrabold text-white">₹10 Lakh</div>
          </div>
        </div>
      </section>

      {/* Benefits & Sample Testimonials + FAQ */}
      <section className="grid gap-6 lg:grid-cols-2">
        <div className="sb-card p-6 space-y-4">
          <h2 className="text-lg font-bold text-white">Demo Resident &amp; RWA Testimonials</h2>
          {[
            {
              quote: "Our society coordinated 28 double-door fridges together and saved hours of showroom haggling.",
              author: "Green Heights Committee — Demonstration Content",
            },
            {
              quote: "Registering non-binding interest let us compare 3 verified vendor quotations transparently.",
              author: "Resident Representative, Pune — Demonstration Content",
            },
          ].map((t) => (
            <div key={t.author} className="rounded-xl border border-[#262930] bg-[#0B0C0E] p-4 space-y-1.5">
              <p className="text-sm text-slate-200">&ldquo;{t.quote}&rdquo;</p>
              <div className="text-xs text-[#F5C431]">{t.author}</div>
            </div>
          ))}
        </div>

        <div className="sb-card p-6 space-y-4">
          <h2 className="flex items-center gap-2 text-lg font-bold text-white">
            <HelpCircle className="h-5 w-5 text-[#10B981]" /> Frequently Asked Questions
          </h2>
          {[
            {
              q: "Am I charged when I register interest in a campaign?",
              a: "No. Interest registration is non-binding. Payment starts only after you review the final negotiated price, warranty, and fee breakdown and explicitly confirm.",
            },
            {
              q: "How do suppliers participate?",
              a: "Suppliers register via the Vendor Portal, submit KYC/GST docs for Platform Admin verification, and compete side-by-side on bulk RFQs.",
            },
            {
              q: "How does my society get an invite code?",
              a: "Submit your residential society details on /societies. Once verified by Platform Admin, a unique join code (like GRN-402) is generated.",
            },
          ].map((f) => (
            <div key={f.q} className="rounded-xl border border-[#262930] bg-[#0B0C0E] p-4 space-y-1">
              <div className="flex items-center gap-1.5 text-sm font-semibold text-white">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981] shrink-0" /> {f.q}
              </div>
              <p className="text-xs text-slate-400">{f.a}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Supplier CTA */}
      <section className="sb-card p-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <Building2 className="h-8 w-8 text-[#10B981]" />
          <div>
            <h2 className="text-base font-bold text-white">Are you an Appliance Brand or Authorized Distributor?</h2>
            <p className="text-xs text-slate-400">
              Bid on verified society bulk demand and schedule coordinated single-gate deliveries.
            </p>
          </div>
        </div>
        <Link
          href="/register"
          className="rounded-xl bg-[#F5C431] px-5 py-2.5 text-xs font-bold text-[#0B0C0E] hover:bg-amber-300 shrink-0"
        >
          Register as Supplier →
        </Link>
      </section>
    </div>
  );
}
