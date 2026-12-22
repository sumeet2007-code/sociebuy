"use client";

import React, { Suspense } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Heart, ShieldCheck, Truck, Award } from "lucide-react";
import { useSociebuy } from "@/lib/store";
import { formatINR } from "@/lib/groupbuy";

function ProductDetailContent() {
  const params = useParams<{ id: string }>();
  const { products, vendors, campaigns, societies, wishlistProductIds, toggleWishlist } =
    useSociebuy();

  const product = products.find((p) => p.id === params.id);
  if (!product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h1 className="text-xl font-bold text-white">Product not found</h1>
        <Link href="/marketplace" className="mt-3 inline-block text-sm text-[#10B981]">
          ← Back to Marketplace
        </Link>
      </div>
    );
  }

  const vendor = vendors.find((v) => v.id === product.vendorId);
  const matchingCampaigns = campaigns.filter((c) => c.productId === product.id);
  const wished = wishlistProductIds.includes(product.id);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-8">
      <Link href="/marketplace" className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-white">
        <ArrowLeft className="h-4 w-4" /> Back to Marketplace
      </Link>

      <div className="sb-card p-6 sm:p-8 grid gap-8 md:grid-cols-12">
        <div className="md:col-span-5">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="h-72 w-full rounded-2xl object-cover border border-[#262930]"
          />
        </div>

        <div className="md:col-span-7 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full bg-[#10B981]/15 px-3 py-1 text-xs font-semibold text-[#10B981]">
              {product.category}
            </span>
            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold ${
                wished
                  ? "border-[#F5C431] bg-[#F5C431]/10 text-[#F5C431]"
                  : "border-[#262930] text-slate-300"
              }`}
            >
              <Heart className="h-3.5 w-3.5" /> {wished ? "Saved in Wishlist" : "Save to Wishlist"}
            </button>
          </div>

          <h1 className="text-2xl font-extrabold text-white">{product.name}</h1>
          <p className="text-xs text-slate-400">
            {product.brand} • Model: {product.model} • Supplier:{" "}
            <strong className="text-white">{vendor?.businessName}</strong>{" "}
            {vendor?.verificationStatus === "verified" && (
              <span className="inline-flex items-center gap-1 text-[#10B981]">
                <ShieldCheck className="h-3.5 w-3.5" /> Verified Supplier
              </span>
            )}
          </p>

          <div className="flex items-baseline gap-3">
            <span className="text-3xl font-extrabold text-[#10B981]">
              {formatINR(product.groupOfferPrice)}
            </span>
            <span className="text-sm text-slate-400 line-through">
              MRP {formatINR(product.standardRetailPrice)}
            </span>
            <span className="text-xs font-semibold text-[#F5C431]">
              Est. Save {formatINR(product.standardRetailPrice - product.groupOfferPrice)}
            </span>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed">{product.description}</p>

          <div className="grid gap-3 sm:grid-cols-2 text-xs">
            <div className="rounded-xl border border-[#262930] bg-[#0B0C0E] p-3 flex items-start gap-2">
              <Award className="h-4 w-4 text-[#F5C431] shrink-0" />
              <span>{product.warrantyInfo}</span>
            </div>
            <div className="rounded-xl border border-[#262930] bg-[#0B0C0E] p-3 flex items-start gap-2">
              <Truck className="h-4 w-4 text-[#10B981] shrink-0" />
              <span>
                {product.deliveryTerms} ({product.availableQuantity} units available)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Matching Campaigns */}
      <div className="sb-card p-6 space-y-4">
        <h2 className="text-base font-bold text-white">
          Society Group-Buying Campaigns for This Product ({matchingCampaigns.length})
        </h2>
        {matchingCampaigns.length === 0 ? (
          <p className="text-xs text-slate-400">
            No active society campaign for this exact SKU yet. Society or Platform Admins can launch one from Admin Console.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {matchingCampaigns.map((camp) => {
              const soc = societies.find((s) => s.id === camp.societyId);
              return (
                <div key={camp.id} className="rounded-xl border border-[#262930] bg-[#0B0C0E] p-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-bold text-white">{camp.name}</div>
                    <div className="text-xs text-slate-400">
                      {soc?.name} • {camp.status}
                    </div>
                  </div>
                  <Link
                    href={`/campaigns/${camp.id}`}
                    className="rounded-xl bg-[#10B981] px-4 py-2 text-xs font-bold text-[#0B0C0E]"
                  >
                    Open Deal →
                  </Link>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ProductDetailPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-slate-400">Loading product...</div>}>
      <ProductDetailContent />
    </Suspense>
  );
}
