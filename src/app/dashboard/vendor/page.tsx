"use client";

import React, { useState } from "react";
import { Store, ShieldCheck, Package, FileText, Truck, Plus } from "lucide-react";
import { useSociebuy } from "@/lib/store";
import { formatINR } from "@/lib/groupbuy";
import { DeliveryStatus, ProductCategoryName } from "@/types";

export default function VendorPortalPage() {
  const {
    vendors,
    currentUser,
    products,
    campaigns,
    quotations,
    bulkOrders,
    deliveries,
    addVendorProduct,
    submitQuotation,
    updateBulkOrderStatus,
    updateDeliveryStatus,
  } = useSociebuy();

  const myVendor = vendors.find((v) => v.userId === currentUser.id) || vendors[0];
  const myProducts = products.filter((p) => p.vendorId === myVendor.id);
  const myQuotes = quotations.filter((q) => q.vendorId === myVendor.id);
  const myBulkOrders = bulkOrders.filter((b) => b.vendorId === myVendor.id);
  const myDeliveries = deliveries.filter((d) => d.vendorId === myVendor.id);

  const [showAddProd, setShowAddProd] = useState(false);
  const [pName, setPName] = useState("");
  const [pBrand, setPBrand] = useState("");
  const [pModel, setPModel] = useState("");
  const [pCat, setPCat] = useState<ProductCategoryName>("Refrigerators");
  const [pRetail, setPRetail] = useState(40000);
  const [pOffer, setPOffer] = useState(33000);

  const [qCampaignId, setQCampaignId] = useState(campaigns[0]?.id || "");
  const [qModel, setQModel] = useState("FC-324DI");
  const [qUnitPrice, setQUnitPrice] = useState(33500);
  const [qQty, setQQty] = useState(30);
  const [qDeliveryCharges, setQDeliveryCharges] = useState(0);
  const [qWarranty, setQWarranty] = useState(24);
  const [qDays, setQDays] = useState(5);
  const [qTerms, setQTerms] = useState("50% on Bulk PO, 50% on Gate Delivery");

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    addVendorProduct({
      name: pName,
      brand: pBrand,
      model: pModel,
      category: pCat,
      description: "Bulk group-buy appliance listing submitted via Vendor Portal.",
      standardRetailPrice: pRetail,
      groupOfferPrice: pOffer,
      warrantyInfo: "2 Years Official Warranty",
      availableQuantity: 60,
      deliveryTerms: "Free society-gate bulk unloading",
    });
    setPName("");
    setShowAddProd(false);
  };

  const handleQuote = (e: React.FormEvent) => {
    e.preventDefault();
    submitQuotation({
      campaignId: qCampaignId,
      productModel: qModel,
      unitPrice: qUnitPrice,
      quantity: qQty,
      deliveryCharges: qDeliveryCharges,
      warrantyMonths: qWarranty,
      deliveryDays: qDays,
      paymentTerms: qTerms,
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#10B981]">
            <Store className="h-3.5 w-3.5" /> Supplier &amp; Vendor Portal
          </span>
          <h1 className="mt-1 text-2xl font-extrabold text-white">{myVendor.businessName}</h1>
          <p className="text-xs text-slate-400">
            GSTIN: {myVendor.gstin} • {myVendor.city} • KYC Doc: {myVendor.documentName || "Submitted"}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-bold uppercase ${
              myVendor.verificationStatus === "verified"
                ? "bg-[#10B981]/15 text-[#10B981]"
                : "bg-amber-500/15 text-amber-300"
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" /> {myVendor.verificationStatus}
          </span>
          <button
            type="button"
            onClick={() => setShowAddProd(!showAddProd)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#10B981] px-4 py-2 text-xs font-bold text-[#0B0C0E]"
          >
            <Plus className="h-4 w-4" /> Add Product
          </button>
        </div>
      </div>

      {showAddProd && (
        <form onSubmit={handleAddProduct} className="sb-card p-6 grid gap-3 sm:grid-cols-3">
          <input required placeholder="Product Name" value={pName} onChange={(e) => setPName(e.target.value)} className="rounded-xl border border-[#262930] bg-[#0B0C0E] px-3 py-2 text-xs text-white" />
          <input required placeholder="Brand (Demo)" value={pBrand} onChange={(e) => setPBrand(e.target.value)} className="rounded-xl border border-[#262930] bg-[#0B0C0E] px-3 py-2 text-xs text-white" />
          <input required placeholder="Model SKU" value={pModel} onChange={(e) => setPModel(e.target.value)} className="rounded-xl border border-[#262930] bg-[#0B0C0E] px-3 py-2 text-xs text-white" />
          <select value={pCat} onChange={(e) => setPCat(e.target.value as ProductCategoryName)} className="rounded-xl border border-[#262930] bg-[#0B0C0E] px-3 py-2 text-xs text-white">
            <option value="Refrigerators">Refrigerators</option>
            <option value="Washing machines">Washing machines</option>
            <option value="Televisions">Televisions</option>
            <option value="Air conditioners">Air conditioners</option>
            <option value="Furniture">Furniture</option>
            <option value="Kitchen appliances">Kitchen appliances</option>
          </select>
          <input type="number" placeholder="Retail MRP (₹)" value={pRetail} onChange={(e) => setPRetail(Number(e.target.value))} className="rounded-xl border border-[#262930] bg-[#0B0C0E] px-3 py-2 text-xs text-white" />
          <input type="number" placeholder="Est. Group Offer (₹)" value={pOffer} onChange={(e) => setPOffer(Number(e.target.value))} className="rounded-xl border border-[#262930] bg-[#0B0C0E] px-3 py-2 text-xs text-white" />
          <button type="submit" className="sm:col-span-3 rounded-xl bg-[#10B981] py-2.5 text-xs font-bold text-[#0B0C0E]">
            Save Product Listing
          </button>
        </form>
      )}

      {/* Submit Bulk Quotation + Existing Quotations */}
      <div className="grid gap-6 lg:grid-cols-12">
        <form onSubmit={handleQuote} className="lg:col-span-5 sb-card p-6 space-y-3">
          <h2 className="flex items-center gap-2 text-base font-bold text-white">
            <FileText className="h-4 w-4 text-[#F5C431]" /> Submit Bulk Quotation
          </h2>
          <select value={qCampaignId} onChange={(e) => setQCampaignId(e.target.value)} className="w-full rounded-xl border border-[#262930] bg-[#0B0C0E] px-3 py-2 text-xs text-white">
            {campaigns.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <div className="grid grid-cols-2 gap-3">
            <input required placeholder="Model" value={qModel} onChange={(e) => setQModel(e.target.value)} className="rounded-xl border border-[#262930] bg-[#0B0C0E] px-3 py-2 text-xs text-white" />
            <input required type="number" placeholder="Unit Price (₹)" value={qUnitPrice} onChange={(e) => setQUnitPrice(Number(e.target.value))} className="rounded-xl border border-[#262930] bg-[#0B0C0E] px-3 py-2 text-xs text-white" />
            <input required type="number" placeholder="Bulk Qty" value={qQty} onChange={(e) => setQQty(Number(e.target.value))} className="rounded-xl border border-[#262930] bg-[#0B0C0E] px-3 py-2 text-xs text-white" />
            <input required type="number" placeholder="Delivery Charge (₹)" value={qDeliveryCharges} onChange={(e) => setQDeliveryCharges(Number(e.target.value))} className="rounded-xl border border-[#262930] bg-[#0B0C0E] px-3 py-2 text-xs text-white" />
            <input required type="number" placeholder="Warranty (Months)" value={qWarranty} onChange={(e) => setQWarranty(Number(e.target.value))} className="rounded-xl border border-[#262930] bg-[#0B0C0E] px-3 py-2 text-xs text-white" />
            <input required type="number" placeholder="Delivery Days" value={qDays} onChange={(e) => setQDays(Number(e.target.value))} className="rounded-xl border border-[#262930] bg-[#0B0C0E] px-3 py-2 text-xs text-white" />
          </div>
          <input required placeholder="Payment Terms" value={qTerms} onChange={(e) => setQTerms(e.target.value)} className="w-full rounded-xl border border-[#262930] bg-[#0B0C0E] px-3 py-2 text-xs text-white" />
          <button type="submit" className="w-full rounded-xl bg-[#F5C431] py-2.5 text-xs font-bold text-[#0B0C0E]">
            Submit Quotation to Admin
          </button>
        </form>

        <div className="lg:col-span-7 sb-card p-6 space-y-4">
          <h2 className="flex items-center gap-2 text-base font-bold text-white">
            <Package className="h-4 w-4 text-[#10B981]" /> Assigned Bulk Orders ({myBulkOrders.length}) &amp; Quotes ({myQuotes.length})
          </h2>
          {myBulkOrders.map((b) => (
            <div key={b.id} className="rounded-xl border border-[#262930] bg-[#0B0C0E] p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div>
                <div className="font-bold text-white">Bulk PO #{b.id} • {b.totalQuantity} units</div>
                <div className="text-[#10B981]">{formatINR(b.totalValue)} • {b.status}</div>
              </div>
              <select
                value={b.status}
                onChange={(e) => updateBulkOrderStatus(b.id, e.target.value as typeof b.status)}
                className="rounded-lg border border-[#262930] bg-[#14161A] px-3 py-1.5 text-xs text-white"
              >
                <option value="sent_to_vendor">sent_to_vendor</option>
                <option value="acknowledged">acknowledged</option>
                <option value="in_fulfilment">in_fulfilment</option>
                <option value="completed">completed</option>
              </select>
            </div>
          ))}

          <div className="space-y-2 border-t border-[#262930] pt-3">
            <div className="text-xs font-semibold text-slate-400">Your Catalog ({myProducts.length} SKUs)</div>
            {myProducts.slice(0, 4).map((p) => (
              <div key={p.id} className="flex justify-between rounded-lg border border-[#262930] bg-[#0B0C0E] px-3 py-2 text-xs">
                <span className="text-white">{p.name}</span>
                <span className="text-[#10B981]">{p.availableQuantity} in stock</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Fulfilment Deliveries */}
      <div className="sb-card p-6 space-y-3">
        <h2 className="flex items-center gap-2 text-base font-bold text-white">
          <Truck className="h-4 w-4 text-[#F5C431]" /> Delivery Fulfilment Updates ({myDeliveries.length})
        </h2>
        {myDeliveries.map((del) => (
          <div key={del.id} className="rounded-xl border border-[#262930] bg-[#0B0C0E] p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div>
              <div className="font-bold text-white">{del.residentName} • Unit {del.apartmentNumber}</div>
              <div className="text-slate-400">{del.deliveryAddress}</div>
            </div>
            <select
              value={del.status}
              onChange={(e) =>
                updateDeliveryStatus(del.id, e.target.value as DeliveryStatus, `Vendor updated status to ${e.target.value}`)
              }
              className="rounded-lg border border-[#262930] bg-[#14161A] px-3 py-1.5 text-xs text-white"
            >
              {["Order confirmed", "Processing", "Packed", "Dispatched", "Out for delivery", "Delivered"].map((st) => (
                <option key={st} value={st}>{st}</option>
              ))}
            </select>
          </div>
        ))}
      </div>
    </div>
  );
}
