import {
  Campaign,
  CampaignInterest,
  SupplierQuotation,
} from "@/types";

export interface OfferPriceBreakdown {
  retailTotal: number;
  negotiatedSubtotal: number;
  estimatedSavings: number;
  platformFeePct: number;
  platformFeeAmount: number;
  gstPct: number;
  gstAmount: number;
  deliveryCharge: number;
  finalPayableAmount: number;
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Computes transparent final offer pricing breakdown (INR).
 * Never inflates reference prices or hides platform fees.
 */
export function calculateOfferBreakdown(params: {
  retailPrice: number;
  negotiatedPrice: number;
  quantity: number;
  platformFeePct: number;
  gstPct?: number;
  deliveryCharge?: number;
}): OfferPriceBreakdown {
  const qty = Math.max(1, params.quantity);
  const retailTotal = Math.round(params.retailPrice * qty);
  const negotiatedSubtotal = Math.round(params.negotiatedPrice * qty);
  const estimatedSavings = Math.max(0, retailTotal - negotiatedSubtotal);
  const platformFeeAmount = Math.round((negotiatedSubtotal * params.platformFeePct) / 100);
  const gstPct = params.gstPct ?? 18;
  // GST is already embedded in MRP/retail comparisons on consumer appliances or applied clearly on base taxable value
  const gstAmount = Math.round((platformFeeAmount * gstPct) / 100);
  const deliveryCharge = Math.round(params.deliveryCharge ?? 0);
  const finalPayableAmount =
    negotiatedSubtotal + platformFeeAmount + gstAmount + deliveryCharge;

  return {
    retailTotal,
    negotiatedSubtotal,
    estimatedSavings,
    platformFeePct: params.platformFeePct,
    platformFeeAmount,
    gstPct,
    gstAmount,
    deliveryCharge,
    finalPayableAmount,
  };
}

/**
 * Computes total interested quantity for a campaign = base seed count + active user interests
 */
export function getCampaignDemandSummary(
  campaign: Campaign,
  interests: CampaignInterest[]
) {
  const activeUserInterests = interests.filter(
    (i) =>
      i.campaignId === campaign.id &&
      (i.status === "interested" || i.status === "accepted_offer")
  );
  const userUnits = activeUserInterests.reduce((sum, i) => sum + i.quantity, 0);
  const confirmedCount = interests.filter(
    (i) => i.campaignId === campaign.id && i.status === "accepted_offer"
  ).length;
  const totalInterested = campaign.baseInterestedCount + userUnits;
  const progressPct = Math.min(
    100,
    Math.round((totalInterested / Math.max(1, campaign.targetBuyers)) * 100)
  );
  const minMoqMet = totalInterested >= campaign.minOrderQuantity;

  return {
    totalInterested,
    confirmedCount,
    progressPct,
    minMoqMet,
    activeUserInterests,
  };
}

/**
 * Aggregates Resident A + B + C + D units for bulk procurement
 */
export function aggregateBulkDemand(
  campaignId: string,
  interests: CampaignInterest[]
) {
  const eligible = interests.filter(
    (i) =>
      i.campaignId === campaignId &&
      (i.status === "interested" || i.status === "accepted_offer")
  );
  const totalUnits = eligible.reduce((s, i) => s + i.quantity, 0);
  return {
    buyerCount: eligible.length,
    totalUnits,
    breakdown: eligible.map((i) => ({
      userId: i.userId,
      residentLabel: i.residentLabel,
      quantity: i.quantity,
      status: i.status,
    })),
  };
}

/**
 * Evaluates side-by-side supplier quotations and highlights:
 * - lowestQuotationId
 * - bestDeliveryId
 * - bestWarrantyId
 * - bestOverallId (composite score — never auto-selects cheapest blindly)
 */
export function evaluateQuotations(quotations: SupplierQuotation[]) {
  if (quotations.length === 0) {
    return {
      lowestQuotationId: null,
      bestDeliveryId: null,
      bestWarrantyId: null,
      bestOverallId: null,
    };
  }

  const withTotals = quotations.map((q) => ({
    q,
    totalLanded: q.unitPrice * q.quantity + q.deliveryCharges,
  }));

  const lowest = [...withTotals].sort((a, b) => a.totalLanded - b.totalLanded)[0].q.id;
  const bestDelivery = [...quotations].sort((a, b) => a.deliveryDays - b.deliveryDays)[0].id;
  const bestWarranty = [...quotations].sort((a, b) => b.warrantyMonths - a.warrantyMonths)[0].id;

  const minLanded = Math.min(...withTotals.map((x) => x.totalLanded));
  const minDays = Math.min(...quotations.map((x) => x.deliveryDays));
  const maxWarranty = Math.max(...quotations.map((x) => x.warrantyMonths));

  let bestOverallId = quotations[0].id;
  let bestComposite = -1;
  for (const item of withTotals) {
    const priceScore = (minLanded / Math.max(1, item.totalLanded)) * 50;
    const speedScore = (minDays / Math.max(1, item.q.deliveryDays)) * 25;
    const warrantyScore = (item.q.warrantyMonths / Math.max(1, maxWarranty)) * 25;
    const composite = priceScore + speedScore + warrantyScore;
    if (composite > bestComposite) {
      bestComposite = composite;
      bestOverallId = item.q.id;
    }
  }

  return {
    lowestQuotationId: lowest,
    bestDeliveryId: bestDelivery,
    bestWarrantyId: bestWarranty,
    bestOverallId,
  };
}
