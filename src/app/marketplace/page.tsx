"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search, Heart, Scale, ShieldCheck, X } from "lucide-react";
import { useSociebuy } from "@/lib/store";
import { formatINR } from "@/lib/groupbuy";
import { ProductCategoryName } from "@/types";

const CATS: Array<"All" | ProductCategoryName> = [
  "All",
  "Refrigerators",
  "Washing machines",
  "Televisions",
  "Air conditioners",
  "Furniture",
  "Kitchen appliances",
  "Electronics",
  "Home essentials",
];

function MarketplaceContent() {
  const params = useSearchParams();
  const initialCat = (params.get("category") as ProductCategoryName) || "All";

  const { products, vendors, campaigns, wishlistProductIds, toggleWishlist } = useSociebuy();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<"All" | ProductCategoryName>(
    CATS.includes(initialCat) ? initialCat : "All"
  );
  const [sortBy, setSortBy] = useState<"savings" | "price-asc" | "price-desc">("savings");
  const [compareIds, setCompareIds] = useState<string[]>([]);

  const approvedProducts = products.filter((p) => p.isApproved);

  const filtered = useMemo(() => {
    return approvedProducts
      .filter((p) => {
        if (category !== "All" && p.category !== category) return false;
        if (query.trim()) {
          const q = query.toLowerCase();
          return (
            p.name.toLowerCase().includes(q) ||
            p.brand.toLowerCase().includes(q) ||
            p.model.toLowerCase().includes(q)
          );
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === "price-asc") return a.groupOfferPrice - b.groupOfferPrice;
        if (sortBy === "price-desc") return b.groupOfferPrice - a.groupOfferPrice;
        return (
          b.standardRetailPrice -
          b.groupOfferPrice -
          (a.standardRetailPrice - a.groupOfferPrice)
        );
      });
  }, [approvedProducts, category, query, sortBy]);

  const toggleCompare = (id: string) => {
    setCompareIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : prev
    );
  };

  const comparedProducts = products.filter((p) => compareIds.includes(p.id));

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-6">
      <div>
        <span className="text-xs font-semibold uppercase tracking-wider text-[#10B981]">
          30+ Demo Home &amp; Appliance Listings
        </span>
        <h1 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
          Society Group-Buying Marketplace
        </h1>
        <p className="mt-1 text-xs text-slate-400">
          Retail reference prices are documented demo MRPs; final bulk offers depend on vendor quotations.
        </p>
      </div>

      {/* Filters */}
      <div className="sb-card p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="lg:col-span-2 relative">
          <Search className="absolute left-3.5 top-3 h-4 w-4 text-slate-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search refrigerators, ACs, TVs, models..."
            className="w-full rounded-xl border border-[#262930] bg-[#0B0C0E] pl-10 pr-3 py-2 text-sm text-white focus:border-[#10B981] focus:outline-none"
          />
        </div>

        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as "All" | ProductCategoryName)}
          className="rounded-xl border border-[#262930] bg-[#0B0C0E] px-3 py-2 text-sm text-white focus:border-[#10B981] focus:outline-none"
        >
          {CATS.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
          className="rounded-xl border border-[#262930] bg-[#0B0C0E] px-3 py-2 text-sm text-white focus:border-[#10B981] focus:outline-none"
        >
          <option value="savings">Highest Group Savings</option>
          <option value="price-asc">Price: Low to High</option>
          <option value="price-desc">Price: High to Low</option>
        </select>
      </div>

      {/* Compare Bar */}
      {comparedProducts.length > 0 && (
        <div className="sb-card border-[#F5C431]/40 p-4 space-y-3">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#F5C431]">
              <Scale className="h-4 w-4" /> Comparing {comparedProducts.length}/3 Products
            </span>
            <button
              type="button"
              onClick={() => setCompareIds([])}
              className="text-xs text-slate-400 hover:text-white"
            >
              Clear
            </button>
          </div>
          <div className="grid gap-3 md:grid-cols-3">
            {comparedProducts.map((cp) => (
              <div key={cp.id} className="rounded-xl border border-[#262930] bg-[#0B0C0E] p-3 text-xs space-y-1">
                <div className="flex justify-between">
                  <strong className="text-white">{cp.name}</strong>
                  <button type="button" onClick={() => toggleCompare(cp.id)}>
                    <X className="h-3.5 w-3.5 text-slate-400" />
                  </button>
                </div>
                <div className="text-slate-400">{cp.brand} • {cp.model}</div>
                <div className="text-[#10B981] font-bold">
                  Est. Group: {formatINR(cp.groupOfferPrice)} (MRP {formatINR(cp.standardRetailPrice)})
                </div>
                <div className="text-slate-400">{cp.warrantyInfo}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Grid */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((p) => {
          const vendor = vendors.find((v) => v.id === p.vendorId);
          const camp = campaigns.find((c) => c.productId === p.id);
          const wished = wishlistProductIds.includes(p.id);
          const compared = compareIds.includes(p.id);

          return (
            <div key={p.id} className="sb-card overflow-hidden flex flex-col justify-between">
              <div>
                <div className="relative h-44 w-full bg-[#0B0C0E]">
                  <img
                    src={p.imageUrl}
                    alt={p.name}
                    className="h-full w-full object-cover opacity-85"
                  />
                  <div className="absolute left-3 top-3 flex gap-1.5">
                    <span className="rounded-full bg-[#0B0C0E]/85 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                      {p.category}
                    </span>
                    {camp && (
                      <span className="rounded-full bg-[#10B981] px-2.5 py-0.5 text-[10px] font-bold text-[#0B0C0E]">
                        Campaign Eligible
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(p.id)}
                    className={`absolute right-3 top-3 rounded-full p-2 ${
                      wished ? "bg-[#F5C431] text-[#0B0C0E]" : "bg-[#0B0C0E]/80 text-white"
                    }`}
                  >
                    <Heart className="h-3.5 w-3.5" />
                  </button>
                </div>

                <div className="p-5 space-y-2">
                  <div className="flex items-center justify-between text-[11px] text-slate-400">
                    <span>{p.brand} • {p.model}</span>
                    {vendor?.verificationStatus === "verified" && (
                      <span className="inline-flex items-center gap-1 text-[#10B981]">
                        <ShieldCheck className="h-3 w-3" /> Verified Supplier
                      </span>
                    )}
                  </div>
                  <Link href={`/products/${p.id}`} className="block text-base font-bold text-white hover:text-[#10B981]">
                    {p.name}
                  </Link>
                  <div className="flex items-baseline gap-2.5 pt-1">
                    <span className="text-lg font-extrabold text-[#10B981]">
                      {formatINR(p.groupOfferPrice)}
                    </span>
                    <span className="text-xs text-slate-400 line-through">
                      {formatINR(p.standardRetailPrice)}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-2">{p.warrantyInfo}</p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-[#262930] px-5 py-3">
                <button
                  type="button"
                  onClick={() => toggleCompare(p.id)}
                  className={`inline-flex items-center gap-1 text-xs font-medium ${
                    compared ? "text-[#F5C431]" : "text-slate-400 hover:text-white"
                  }`}
                >
                  <Scale className="h-3.5 w-3.5" /> {compared ? "Comparing" : "Compare"}
                </button>
                <div className="flex gap-2">
                  {camp && (
                    <Link
                      href={`/campaigns/${camp.id}`}
                      className="rounded-lg bg-[#10B981]/15 px-2.5 py-1.5 text-xs font-semibold text-[#10B981]"
                    >
                      Join Deal
                    </Link>
                  )}
                  <Link
                    href={`/products/${p.id}`}
                    className="rounded-lg border border-[#262930] px-2.5 py-1.5 text-xs font-medium text-white hover:border-[#10B981]"
                  >
                    Specs →
                  </Link>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function MarketplacePage() {
  return (
    <Suspense fallback={<div className="p-12 text-center text-sm text-slate-400">Loading marketplace...</div>}>
      <MarketplaceContent />
    </Suspense>
  );
}
