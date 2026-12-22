"use client";

import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  AuditLog,
  BulkOrder,
  Campaign,
  CampaignInterest,
  CampaignStatus,
  CustomerOrder,
  DeliveryRecord,
  DeliveryStatus,
  NotificationItem,
  PaymentRecord,
  Product,
  ProductCategoryName,
  Society,
  SupplierQuotation,
  SupportTicket,
  UserAccount,
  UserRole,
  Vendor,
} from "@/types";
import {
  CORE_USERS,
  SEED_AUDIT_LOGS,
  SEED_BULK_ORDERS,
  SEED_CAMPAIGNS,
  SEED_DELIVERIES,
  SEED_DEMO_RESIDENTS_200,
  SEED_INTERESTS,
  SEED_NOTIFICATIONS,
  SEED_ORDERS,
  SEED_PAYMENTS,
  SEED_PRODUCTS,
  SEED_QUOTATIONS,
  SEED_SOCIETIES,
  SEED_TICKETS,
  SEED_VENDORS,
} from "@/data/seedData";
import { aggregateBulkDemand, calculateOfferBreakdown, formatINR } from "@/lib/groupbuy";
import { isExternalMessagingConfigured, isSupabaseConfigured, supabase } from "@/lib/supabase";

interface SociebuyContextType {
  users: UserAccount[];
  currentUser: UserAccount;
  isAuthenticated: boolean;
  societies: Society[];
  vendors: Vendor[];
  products: Product[];
  campaigns: Campaign[];
  interests: CampaignInterest[];
  quotations: SupplierQuotation[];
  bulkOrders: BulkOrder[];
  orders: CustomerOrder[];
  payments: PaymentRecord[];
  deliveries: DeliveryRecord[];
  wishlistProductIds: string[];
  notifications: NotificationItem[];
  tickets: SupportTicket[];
  auditLogs: AuditLog[];
  defaultPlatformFeePct: number;
  toastMessage: string | null;

  showToast: (msg: string) => void;
  switchRole: (role: UserRole) => void;
  login: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  register: (input: {
    fullName: string;
    email: string;
    password: string;
    phone: string;
    role: UserRole;
    societyCode?: string;
    apartmentNumber?: string;
    businessName?: string;
    gstin?: string;
    city?: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  sendPasswordReset: (email: string) => Promise<{ ok: boolean; message: string }>;
  logout: () => void;

  // Society & Resident
  registerSociety: (input: Omit<Society, "id" | "verificationStatus" | "registeredResidentsCount" | "announcements" | "createdAt" | "societyCode">) => void;
  verifySociety: (societyId: string, status: "verified" | "rejected") => void;
  joinSocietyByCode: (code: string, apartmentNumber: string, deliveryAddress: string) => { ok: boolean; error?: string };
  updateResidentProfile: (updates: Partial<UserAccount>) => void;
  publishAnnouncement: (societyId: string, title: string, body: string) => void;

  // Products & Wishlist
  toggleWishlist: (productId: string) => void;
  addVendorProduct: (input: {
    name: string;
    brand: string;
    model: string;
    category: ProductCategoryName;
    description: string;
    standardRetailPrice: number;
    groupOfferPrice: number;
    warrantyInfo: string;
    availableQuantity: number;
    deliveryTerms: string;
  }) => void;
  toggleProductApproval: (productId: string) => void;

  // Campaigns & Interests
  createCampaign: (input: {
    name: string;
    societyId: string;
    productId: string;
    targetBuyers: number;
    minOrderQuantity: number;
    endDate: string;
    deliveryEstimate: string;
  }) => void;
  registerInterest: (campaignId: string, quantity: number) => { ok: boolean; error?: string };
  withdrawInterest: (campaignId: string) => void;
  updateCampaignStatus: (campaignId: string, status: CampaignStatus) => void;

  // Vendors, Quotations & Bulk Orders
  verifyVendor: (vendorId: string, status: "verified" | "rejected") => void;
  submitQuotation: (input: {
    campaignId: string;
    productModel: string;
    unitPrice: number;
    quantity: number;
    deliveryCharges: number;
    warrantyMonths: number;
    deliveryDays: number;
    paymentTerms: string;
  }) => void;
  recordNegotiation: (quotationId: string, revisedUnitPrice: number, note: string) => void;
  approveQuotationAndPublishOffer: (quotationId: string) => void;
  createBulkOrderFromCampaign: (campaignId: string) => { ok: boolean; error?: string };
  updateBulkOrderStatus: (bulkOrderId: string, status: BulkOrder["status"]) => void;

  // Checkout, Payments & Delivery
  acceptOfferAndCreateOrder: (
    campaignId: string,
    quantity: number
  ) => Promise<{ ok: boolean; orderId?: string; error?: string }>;
  declineOffer: (campaignId: string) => void;
  payOrderTestMode: (
    orderId: string,
    simulateFailure?: boolean
  ) => Promise<{ ok: boolean; error?: string }>;
  refundPayment: (paymentId: string, reason: string) => void;
  updateDeliveryStatus: (deliveryId: string, status: DeliveryStatus, note: string) => void;

  // Admin & Support
  setDefaultPlatformFeePct: (pct: number) => void;
  toggleUserActive: (userId: string) => void;
  createSupportTicket: (subject: string, description: string) => void;
  resolveSupportTicket: (ticketId: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
}

const SociebuyContext = createContext<SociebuyContextType | undefined>(undefined);

const KEYS = {
  users: "sb_users_v1",
  currUser: "sb_curr_user_v1",
  societies: "sb_societies_v1",
  vendors: "sb_vendors_v1",
  products: "sb_products_v1",
  campaigns: "sb_campaigns_v1",
  interests: "sb_interests_v1",
  quotations: "sb_quotations_v1",
  bulkOrders: "sb_bulk_v1",
  orders: "sb_orders_v1",
  payments: "sb_payments_v1",
  deliveries: "sb_deliveries_v1",
  wishlist: "sb_wishlist_v1",
  notifs: "sb_notifs_v1",
  tickets: "sb_tickets_v1",
  audits: "sb_audits_v1",
  fee: "sb_fee_v1",
};

export function SociebuyProvider({ children }: { children: React.ReactNode }) {
  const initialUsers = useMemo(() => {
    const extraRoles = CORE_USERS.slice(1);
    return [...SEED_DEMO_RESIDENTS_200, ...extraRoles];
  }, []);

  const [users, setUsers] = useState<UserAccount[]>(initialUsers);
  const [currentUser, setCurrentUser] = useState<UserAccount>(CORE_USERS[0]);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);

  const [societies, setSocieties] = useState<Society[]>(SEED_SOCIETIES);
  const [vendors, setVendors] = useState<Vendor[]>(SEED_VENDORS);
  const [products, setProducts] = useState<Product[]>(SEED_PRODUCTS);
  const [campaigns, setCampaigns] = useState<Campaign[]>(SEED_CAMPAIGNS);
  const [interests, setInterests] = useState<CampaignInterest[]>(SEED_INTERESTS);
  const [quotations, setQuotations] = useState<SupplierQuotation[]>(SEED_QUOTATIONS);
  const [bulkOrders, setBulkOrders] = useState<BulkOrder[]>(SEED_BULK_ORDERS);
  const [orders, setOrders] = useState<CustomerOrder[]>(SEED_ORDERS);
  const [payments, setPayments] = useState<PaymentRecord[]>(SEED_PAYMENTS);
  const [deliveries, setDeliveries] = useState<DeliveryRecord[]>(SEED_DELIVERIES);
  const [wishlistProductIds, setWishlistProductIds] = useState<string[]>(["prod-1", "prod-9"]);
  const [notifications, setNotifications] = useState<NotificationItem[]>(SEED_NOTIFICATIONS);
  const [tickets, setTickets] = useState<SupportTicket[]>(SEED_TICKETS);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(SEED_AUDIT_LOGS);
  const [defaultPlatformFeePct, setFeeState] = useState<number>(2.5);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const load = <T,>(k: string, setter: (v: T) => void) => {
          const raw = localStorage.getItem(k);
          if (raw) setter(JSON.parse(raw));
        };
        load(KEYS.users, setUsers);
        load(KEYS.currUser, setCurrentUser);
        load(KEYS.societies, setSocieties);
        load(KEYS.vendors, setVendors);
        load(KEYS.products, setProducts);
        load(KEYS.campaigns, setCampaigns);
        load(KEYS.interests, setInterests);
        load(KEYS.quotations, setQuotations);
        load(KEYS.bulkOrders, setBulkOrders);
        load(KEYS.orders, setOrders);
        load(KEYS.payments, setPayments);
        load(KEYS.deliveries, setDeliveries);
        load(KEYS.wishlist, setWishlistProductIds);
        load(KEYS.notifs, setNotifications);
        load(KEYS.tickets, setTickets);
        load(KEYS.audits, setAuditLogs);
        load(KEYS.fee, setFeeState);
      } catch {}
    });
  }, []);

  const persist = (k: string, v: unknown) => {
    try {
      localStorage.setItem(k, JSON.stringify(v));
    } catch {}
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const addAudit = (action: string, entityType: string, entityId: string, summary: string) => {
    setAuditLogs((prev) => {
      const next: AuditLog[] = [
        {
          id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          actorRole: currentUser.role,
          actorName: currentUser.fullName,
          action,
          entityType,
          entityId,
          summary,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ];
      persist(KEYS.audits, next);
      return next;
    });
  };

  const pushNotif = (userId: string, title: string, message: string, eventType: string) => {
    setNotifications((prev) => {
      const next: NotificationItem[] = [
        {
          id: `ntf-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          userId,
          title,
          message,
          eventType,
          channelNote: isExternalMessagingConfigured
            ? "In-app + external alert dispatched"
            : "In-app delivered (Email/WhatsApp credentials not configured)",
          isRead: false,
          createdAt: new Date().toISOString(),
        },
        ...prev,
      ];
      persist(KEYS.notifs, next);
      return next;
    });
  };

  const switchRole = (role: UserRole) => {
    const found =
      CORE_USERS.find((u) => u.role === role) ||
      users.find((u) => u.role === role) ||
      CORE_USERS[0];
    setCurrentUser(found);
    persist(KEYS.currUser, found);
    setIsAuthenticated(true);
    showToast(`Switched active role to ${role.replace("_", " ").toUpperCase()}`);
  };

  const login = async (email: string, password: string) => {
    if (!email.trim() || !password.trim()) {
      return { ok: false, error: "Email and password required." };
    }
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) return { ok: false, error: error.message };
    }
    const found = users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!found) {
      return { ok: false, error: "Account not found. Please sign up first." };
    }
    if (!found.isActive) {
      return { ok: false, error: "Account suspended by Platform Admin." };
    }
    setCurrentUser(found);
    persist(KEYS.currUser, found);
    setIsAuthenticated(true);
    showToast(`Signed in as ${found.fullName}`);
    return { ok: true };
  };

  const register: SociebuyContextType["register"] = async (input) => {
    if (!input.fullName.trim() || !input.email.trim() || input.password.length < 6) {
      return { ok: false, error: "Provide name, valid email, and 6+ char password." };
    }
    if (users.some((u) => u.email.toLowerCase() === input.email.trim().toLowerCase())) {
      return { ok: false, error: "Email already exists." };
    }

    let matchedSocietyId: string | undefined;
    if (input.role === "resident" && input.societyCode?.trim()) {
      const soc = societies.find(
        (s) =>
          s.verificationStatus === "verified" &&
          s.societyCode?.toUpperCase() === input.societyCode!.trim().toUpperCase()
      );
      if (!soc) {
        return { ok: false, error: "Invalid or unverified society invite code." };
      }
      matchedSocietyId = soc.id;
    }

    const userId = `usr-${Date.now()}`;
    const newUser: UserAccount = {
      id: userId,
      email: input.email.trim(),
      fullName: input.fullName.trim(),
      phone: input.phone.trim() || "+91 ",
      role: input.role,
      emailVerified: true,
      isActive: true,
      societyId: matchedSocietyId,
      apartmentNumber: input.apartmentNumber?.trim(),
      deliveryAddress: matchedSocietyId
        ? `${input.apartmentNumber || "Flat"}, ${
            societies.find((s) => s.id === matchedSocietyId)?.name || ""
          }`
        : undefined,
      createdAt: new Date().toISOString(),
    };

    const nextUsers = [newUser, ...users];
    setUsers(nextUsers);
    persist(KEYS.users, nextUsers);

    if (matchedSocietyId) {
      const nextSoc = societies.map((s) =>
        s.id === matchedSocietyId
          ? { ...s, registeredResidentsCount: s.registeredResidentsCount + 1 }
          : s
      );
      setSocieties(nextSoc);
      persist(KEYS.societies, nextSoc);
    }

    if (input.role === "vendor") {
      const newVendor: Vendor = {
        id: `vnd-${Date.now()}`,
        userId,
        businessName: input.businessName?.trim() || input.fullName.trim(),
        gstin: input.gstin?.trim() || "Pending GSTIN",
        city: input.city?.trim() || "Bengaluru",
        officialEmail: input.email.trim(),
        phone: input.phone.trim() || "+91 ",
        verificationStatus: "pending",
        rating: 0,
        createdAt: new Date().toISOString(),
      };
      const nextV = [newVendor, ...vendors];
      setVendors(nextV);
      persist(KEYS.vendors, nextV);
    }

    setCurrentUser(newUser);
    persist(KEYS.currUser, newUser);
    setIsAuthenticated(true);
    showToast("Account registered cleanly!");
    return { ok: true };
  };

  const sendPasswordReset = async (email: string) => {
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.resetPasswordForEmail(email.trim());
    }
    return { ok: true, message: `Password reset email queued for ${email.trim()}.` };
  };

  const logout = () => {
    setIsAuthenticated(false);
    showToast("Signed out safely.");
  };

  const registerSociety: SociebuyContextType["registerSociety"] = (input) => {
    const newSoc: Society = {
      ...input,
      id: `soc-${Date.now()}`,
      verificationStatus: "pending",
      registeredResidentsCount: 0,
      announcements: [],
      createdAt: new Date().toISOString(),
    };
    const next = [newSoc, ...societies];
    setSocieties(next);
    persist(KEYS.societies, next);
    addAudit("REGISTER_SOCIETY", "society", newSoc.id, `Submitted society "${newSoc.name}" for verification`);
    showToast(`Submitted "${newSoc.name}" for Platform Admin approval.`);
  };

  const verifySociety = (societyId: string, status: "verified" | "rejected") => {
    if (currentUser.role !== "platform_admin") return;
    const code =
      status === "verified"
        ? `SOC-${Math.random().toString(36).slice(2, 6).toUpperCase()}`
        : undefined;
    const next = societies.map((s) =>
      s.id === societyId
        ? { ...s, verificationStatus: status, societyCode: s.societyCode || code }
        : s
    );
    setSocieties(next);
    persist(KEYS.societies, next);
    const target = next.find((s) => s.id === societyId);
    addAudit(
      "VERIFY_SOCIETY",
      "society",
      societyId,
      `Society ${target?.name} marked ${status}${target?.societyCode ? ` (Code: ${target.societyCode})` : ""}`
    );
    showToast(`Society ${status}${target?.societyCode ? ` • Code: ${target.societyCode}` : ""}`);
  };

  const joinSocietyByCode = (code: string, apartmentNumber: string, deliveryAddress: string) => {
    const soc = societies.find(
      (s) =>
        s.verificationStatus === "verified" &&
        s.societyCode?.toUpperCase() === code.trim().toUpperCase()
    );
    if (!soc) return { ok: false, error: "Invalid or pending society code." };

    const updatedUser: UserAccount = {
      ...currentUser,
      societyId: soc.id,
      apartmentNumber: apartmentNumber.trim(),
      deliveryAddress: deliveryAddress.trim(),
    };
    setCurrentUser(updatedUser);
    persist(KEYS.currUser, updatedUser);
    const nextUsers = users.map((u) => (u.id === currentUser.id ? updatedUser : u));
    setUsers(nextUsers);
    persist(KEYS.users, nextUsers);

    const nextSoc = societies.map((s) =>
      s.id === soc.id ? { ...s, registeredResidentsCount: s.registeredResidentsCount + 1 } : s
    );
    setSocieties(nextSoc);
    persist(KEYS.societies, nextSoc);
    showToast(`Joined ${soc.name} (Unit ${apartmentNumber})!`);
    return { ok: true };
  };

  const updateResidentProfile = (updates: Partial<UserAccount>) => {
    const updated = { ...currentUser, ...updates };
    setCurrentUser(updated);
    persist(KEYS.currUser, updated);
    const nextUsers = users.map((u) => (u.id === currentUser.id ? updated : u));
    setUsers(nextUsers);
    persist(KEYS.users, nextUsers);
    showToast("Profile updated.");
  };

  const publishAnnouncement = (societyId: string, title: string, body: string) => {
    const next = societies.map((s) =>
      s.id === societyId
        ? {
            ...s,
            announcements: [
              { id: `ann-${Date.now()}`, title, body, createdAt: new Date().toISOString() },
              ...s.announcements,
            ],
          }
        : s
    );
    setSocieties(next);
    persist(KEYS.societies, next);
    showToast("Society announcement published!");
  };

  const toggleWishlist = (productId: string) => {
    const exists = wishlistProductIds.includes(productId);
    const next = exists
      ? wishlistProductIds.filter((id) => id !== productId)
      : [...wishlistProductIds, productId];
    setWishlistProductIds(next);
    persist(KEYS.wishlist, next);
    showToast(exists ? "Removed from wishlist." : "Added to wishlist.");
  };

  const addVendorProduct: SociebuyContextType["addVendorProduct"] = (input) => {
    const myVendor = vendors.find((v) => v.userId === currentUser.id) || vendors[0];
    const prod: Product = {
      id: `prod-${Date.now()}`,
      vendorId: myVendor.id,
      name: input.name,
      brand: input.brand,
      model: input.model,
      category: input.category,
      description: input.description,
      imageUrl: "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=700&q=80",
      standardRetailPrice: input.standardRetailPrice,
      groupOfferPrice: input.groupOfferPrice,
      warrantyInfo: input.warrantyInfo,
      availableQuantity: input.availableQuantity,
      deliveryTerms: input.deliveryTerms,
      specifications: { Model: input.model, Category: input.category },
      isApproved: myVendor.verificationStatus === "verified",
    };
    const next = [prod, ...products];
    setProducts(next);
    persist(KEYS.products, next);
    showToast(`Added product "${prod.name}"`);
  };

  const toggleProductApproval = (productId: string) => {
    const next = products.map((p) =>
      p.id === productId ? { ...p, isApproved: !p.isApproved } : p
    );
    setProducts(next);
    persist(KEYS.products, next);
    showToast("Product approval status toggled.");
  };

  const createCampaign: SociebuyContextType["createCampaign"] = (input) => {
    const prod = products.find((p) => p.id === input.productId);
    const camp: Campaign = {
      id: `camp-${Date.now()}`,
      name: input.name,
      societyId: input.societyId,
      productId: input.productId,
      vendorId: prod?.vendorId,
      startDate: new Date().toISOString().slice(0, 10),
      endDate: input.endDate,
      targetBuyers: input.targetBuyers,
      minOrderQuantity: input.minOrderQuantity,
      baseInterestedCount: 0,
      negotiatedOfferPrice: prod?.groupOfferPrice,
      platformFeePct: defaultPlatformFeePct,
      status: "Open for interest",
      deliveryEstimate: input.deliveryEstimate,
    };
    const next = [camp, ...campaigns];
    setCampaigns(next);
    persist(KEYS.campaigns, next);
    addAudit("CREATE_CAMPAIGN", "campaign", camp.id, `Launched campaign "${camp.name}"`);
    pushNotif(
      currentUser.id,
      `New Campaign Launched: ${camp.name}`,
      `Target: ${camp.targetBuyers} apartments. Register non-binding interest now!`,
      "campaign_launched"
    );
    showToast(`Campaign "${camp.name}" launched!`);
  };

  const registerInterest = (campaignId: string, quantity: number) => {
    const camp = campaigns.find((c) => c.id === campaignId);
    if (!camp) return { ok: false, error: "Campaign not found." };
    if (camp.status === "Cancelled" || camp.status === "Completed") {
      return { ok: false, error: "Campaign is closed." };
    }
    const existing = interests.find(
      (i) => i.campaignId === campaignId && i.userId === currentUser.id
    );
    let next: CampaignInterest[];
    if (existing) {
      next = interests.map((i) =>
        i.id === existing.id ? { ...i, quantity, status: "interested" } : i
      );
    } else {
      next = [
        {
          id: `int-${Date.now()}`,
          campaignId,
          userId: currentUser.id,
          residentLabel: `${currentUser.fullName} (${currentUser.apartmentNumber || "Unit"})`,
          societyId: camp.societyId,
          quantity,
          status: "interested",
          createdAt: new Date().toISOString(),
        },
        ...interests,
      ];
    }
    setInterests(next);
    persist(KEYS.interests, next);
    showToast("Interest registered (zero charge until you accept the final offer).");
    return { ok: true };
  };

  const withdrawInterest = (campaignId: string) => {
    const next = interests.map((i) =>
      i.campaignId === campaignId && i.userId === currentUser.id
        ? { ...i, status: "withdrawn" as const }
        : i
    );
    setInterests(next);
    persist(KEYS.interests, next);
    showToast("Interest withdrawn cleanly.");
  };

  const updateCampaignStatus = (campaignId: string, status: CampaignStatus) => {
    const next = campaigns.map((c) => (c.id === campaignId ? { ...c, status } : c));
    setCampaigns(next);
    persist(KEYS.campaigns, next);
    addAudit("UPDATE_CAMPAIGN_STATUS", "campaign", campaignId, `Changed status to ${status}`);
    showToast(`Campaign status -> ${status}`);
  };

  const verifyVendor = (vendorId: string, status: "verified" | "rejected") => {
    if (currentUser.role !== "platform_admin") return;
    const next = vendors.map((v) => (v.id === vendorId ? { ...v, verificationStatus: status } : v));
    setVendors(next);
    persist(KEYS.vendors, next);
    addAudit("VERIFY_VENDOR", "vendor", vendorId, `Vendor marked ${status}`);
    showToast(`Vendor marked ${status}`);
  };

  const submitQuotation: SociebuyContextType["submitQuotation"] = (input) => {
    const myVendor = vendors.find((v) => v.userId === currentUser.id) || vendors[0];
    const q: SupplierQuotation = {
      id: `quot-${Date.now()}`,
      campaignId: input.campaignId,
      vendorId: myVendor.id,
      productModel: input.productModel,
      unitPrice: input.unitPrice,
      quantity: input.quantity,
      taxPct: 18,
      deliveryCharges: input.deliveryCharges,
      warrantyMonths: input.warrantyMonths,
      deliveryDays: input.deliveryDays,
      paymentTerms: input.paymentTerms,
      expiresAt: new Date(Date.now() + 7 * 86400000).toISOString(),
      status: "submitted",
      negotiationHistory: [
        {
          note: "Initial vendor quotation submitted",
          revisedUnitPrice: input.unitPrice,
          actor: myVendor.businessName,
          createdAt: new Date().toISOString(),
        },
      ],
      createdAt: new Date().toISOString(),
    };
    const next = [q, ...quotations];
    setQuotations(next);
    persist(KEYS.quotations, next);
    addAudit("SUBMIT_QUOTATION", "quotation", q.id, `${myVendor.businessName} quoted ${formatINR(q.unitPrice)}/unit`);
    showToast("Supplier quotation submitted!");
  };

  const recordNegotiation = (quotationId: string, revisedUnitPrice: number, note: string) => {
    const next = quotations.map((q) =>
      q.id === quotationId
        ? {
            ...q,
            unitPrice: revisedUnitPrice,
            status: "negotiating" as const,
            negotiationHistory: [
              ...q.negotiationHistory,
              {
                note,
                revisedUnitPrice,
                actor: currentUser.fullName,
                createdAt: new Date().toISOString(),
              },
            ],
          }
        : q
    );
    setQuotations(next);
    persist(KEYS.quotations, next);
    addAudit("NEGOTIATE_QUOTE", "quotation", quotationId, `Revised offer to ${formatINR(revisedUnitPrice)} — ${note}`);
    showToast("Negotiation round recorded.");
  };

  const approveQuotationAndPublishOffer = (quotationId: string) => {
    const quote = quotations.find((q) => q.id === quotationId);
    if (!quote) return;
    const camp = campaigns.find((c) => c.id === quote.campaignId);
    const prod = products.find((p) => p.id === camp?.productId);
    if (!camp || !prod) return;

    const nextQuotes = quotations.map((q) =>
      q.campaignId === camp.id
        ? { ...q, status: q.id === quotationId ? ("approved" as const) : ("rejected" as const) }
        : q
    );
    setQuotations(nextQuotes);
    persist(KEYS.quotations, nextQuotes);

    const nextCamps = campaigns.map((c) =>
      c.id === camp.id
        ? {
            ...c,
            vendorId: quote.vendorId,
            negotiatedOfferPrice: quote.unitPrice,
            status: "Offer ready" as const,
            offer: {
              id: `off-${Date.now()}`,
              campaignId: camp.id,
              retailPrice: prod.standardRetailPrice,
              negotiatedPrice: quote.unitPrice,
              platformFeePct: c.platformFeePct,
              gstPct: quote.taxPct,
              deliveryCharge: Math.round(quote.deliveryCharges / Math.max(1, quote.quantity)),
              warrantyTerms: `${quote.warrantyMonths} Months Official Warranty`,
              deliveryTerms: `Estimated ${quote.deliveryDays} days (${quote.paymentTerms})`,
              acceptanceDeadline: new Date(Date.now() + 5 * 86400000).toISOString(),
              publishedAt: new Date().toISOString(),
            },
          }
        : c
    );
    setCampaigns(nextCamps);
    persist(KEYS.campaigns, nextCamps);

    addAudit(
      "APPROVE_AND_PUBLISH_OFFER",
      "campaign",
      camp.id,
      `Approved quote ${quotationId} at ${formatINR(quote.unitPrice)}/unit & published final offer`
    );
    pushNotif(
      currentUser.id,
      `Final Offer Published: ${camp.name}`,
      `Negotiated price ${formatINR(quote.unitPrice)}/unit (MRP ${formatINR(prod.standardRetailPrice)}). Review & confirm now!`,
      "offer_published"
    );
    showToast("Quotation approved & Final Offer published to society residents!");
  };

  const acceptOfferAndCreateOrder = async (
    campaignId: string,
    quantity: number
  ): Promise<{ ok: boolean; orderId?: string; error?: string }> => {
    const camp = campaigns.find((c) => c.id === campaignId);
    const prod = products.find((p) => p.id === camp?.productId);
    if (!camp || !prod || !camp.offer) {
      return { ok: false, error: "Final negotiated offer is not published yet." };
    }

    const idempotencyKey = `ord-${camp.id}-${currentUser.id}-${Date.now()}`;
    const existingOrderPairs = orders
      .filter((o) => o.orderStatus !== "cancelled")
      .map((o) => `${o.campaignId}:${o.userId}`);

    let serverBreakdown = calculateOfferBreakdown({
      retailPrice: camp.offer.retailPrice,
      negotiatedPrice: camp.offer.negotiatedPrice,
      quantity,
      platformFeePct: camp.offer.platformFeePct,
      gstPct: camp.offer.gstPct,
      deliveryCharge: camp.offer.deliveryCharge,
    });
    let providerOrderRef = `order_rzp_test_${Date.now()}`;

    try {
      const resp = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idempotencyKey,
          campaignId: camp.id,
          userId: currentUser.id,
          quantity,
          availableQuantity: prod.availableQuantity,
          retailPrice: camp.offer.retailPrice,
          negotiatedPrice: camp.offer.negotiatedPrice,
          platformFeePct: camp.offer.platformFeePct,
          gstPct: camp.offer.gstPct,
          deliveryCharge: camp.offer.deliveryCharge,
          existingOrderPairs,
          existingIdempotencyKeys: orders.map((o) => o.idempotencyKey),
        }),
      });
      if (!resp.ok) {
        const err = await resp.json();
        showToast(err.error || "Order rejected.");
        return { ok: false, error: err.error };
      }
      const data = await resp.json();
      serverBreakdown = data;
      providerOrderRef = data.providerOrderRef;
    } catch {}

    const orderId = `ord-${Date.now()}`;
    const newOrder: CustomerOrder = {
      id: orderId,
      idempotencyKey,
      userId: currentUser.id,
      residentName: currentUser.fullName,
      societyId: camp.societyId,
      campaignId: camp.id,
      productId: prod.id,
      vendorId: camp.vendorId || prod.vendorId,
      quantity,
      apartmentNumber: currentUser.apartmentNumber || "B-804",
      deliveryAddress:
        currentUser.deliveryAddress || "Green Heights, Sarjapur Road, Bengaluru",
      retailTotal: serverBreakdown.retailTotal,
      negotiatedSubtotal: serverBreakdown.negotiatedSubtotal,
      platformFee: serverBreakdown.platformFeeAmount,
      taxAmount: serverBreakdown.gstAmount,
      deliveryCharge: serverBreakdown.deliveryCharge,
      finalPayableAmount: serverBreakdown.finalPayableAmount,
      orderStatus: "awaiting_payment",
      createdAt: new Date().toISOString(),
    };

    const nextOrders = [newOrder, ...orders];
    setOrders(nextOrders);
    persist(KEYS.orders, nextOrders);

    const newPay: PaymentRecord = {
      id: `pay-${Date.now()}`,
      customerOrderId: orderId,
      userId: currentUser.id,
      provider: "razorpay_test",
      providerOrderRef,
      amount: serverBreakdown.finalPayableAmount,
      status: "initiated",
      createdAt: new Date().toISOString(),
    };
    const nextPays = [newPay, ...payments];
    setPayments(nextPays);
    persist(KEYS.payments, nextPays);

    const nextInts = interests.map((i) =>
      i.campaignId === camp.id && i.userId === currentUser.id
        ? { ...i, status: "accepted_offer" as const, quantity }
        : i
    );
    setInterests(nextInts);
    persist(KEYS.interests, nextInts);

    showToast(`Order ${orderId} created! Complete Razorpay test verification to confirm.`);
    return { ok: true, orderId };
  };

  const declineOffer = (campaignId: string) => {
    const next = interests.map((i) =>
      i.campaignId === campaignId && i.userId === currentUser.id
        ? { ...i, status: "declined_offer" as const }
        : i
    );
    setInterests(next);
    persist(KEYS.interests, next);
    showToast("Offer declined — no charge created.");
  };

  const payOrderTestMode = async (
    orderId: string,
    simulateFailure = false
  ): Promise<{ ok: boolean; error?: string }> => {
    const ord = orders.find((o) => o.id === orderId);
    const pay = payments.find((p) => p.customerOrderId === orderId);
    if (!ord || !pay) return { ok: false, error: "Order or payment record missing." };

    try {
      // 1. Simulate gateway test callback
      const initRes = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "initiate_test_callback",
          providerOrderRef: pay.providerOrderRef,
          amount: ord.finalPayableAmount,
          simulateFailure,
        }),
      });
      if (!initRes.ok) {
        const err = await initRes.json();
        const nextPays = payments.map((p) =>
          p.id === pay.id ? { ...p, status: "failed" as const } : p
        );
        setPayments(nextPays);
        persist(KEYS.payments, nextPays);
        showToast(err.error || "Test payment declined.");
        return { ok: false, error: err.error };
      }
      const gatewayPayload = await initRes.json();

      // 2. Server-side HMAC signature verification before marking confirmed
      const verifyRes = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "verify",
          providerOrderRef: gatewayPayload.providerOrderRef,
          providerPaymentRef: gatewayPayload.providerPaymentRef,
          signature: gatewayPayload.signature,
          amount: ord.finalPayableAmount,
        }),
      });
      if (!verifyRes.ok) {
        return { ok: false, error: "Server payment verification failed." };
      }
      const verified = await verifyRes.json();

      const nextPays = payments.map((p) =>
        p.id === pay.id
          ? {
              ...p,
              status: "verified_paid" as const,
              providerPaymentRef: verified.providerPaymentRef,
              verifiedAt: verified.verifiedAt,
            }
          : p
      );
      setPayments(nextPays);
      persist(KEYS.payments, nextPays);

      const nextOrders = orders.map((o) =>
        o.id === ord.id ? { ...o, orderStatus: "confirmed" as const } : o
      );
      setOrders(nextOrders);
      persist(KEYS.orders, nextOrders);

      // Decrement inventory atomically
      const nextProds = products.map((pr) =>
        pr.id === ord.productId
          ? { ...pr, availableQuantity: Math.max(0, pr.availableQuantity - ord.quantity) }
          : pr
      );
      setProducts(nextProds);
      persist(KEYS.products, nextProds);

      // Create Delivery Tracking entry
      const newDel: DeliveryRecord = {
        id: `del-${Date.now()}`,
        customerOrderId: ord.id,
        userId: ord.userId,
        residentName: ord.residentName,
        societyId: ord.societyId,
        vendorId: ord.vendorId,
        productId: ord.productId,
        apartmentNumber: ord.apartmentNumber,
        deliveryAddress: ord.deliveryAddress,
        deliveryMode: "society_coordinated",
        expectedDeliveryDate: new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10),
        status: "Order confirmed",
        events: [
          {
            status: "Order confirmed",
            note: `Payment verified (${verified.providerPaymentRef})`,
            recordedAt: new Date().toISOString(),
          },
        ],
      };
      const nextDels = [newDel, ...deliveries];
      setDeliveries(nextDels);
      persist(KEYS.deliveries, nextDels);

      addAudit(
        "PAYMENT_VERIFIED",
        "payment",
        pay.id,
        `Server-verified Razorpay test payment ${formatINR(ord.finalPayableAmount)} for order ${ord.id}`
      );
      pushNotif(
        ord.userId,
        `Payment Confirmed (${formatINR(ord.finalPayableAmount)})`,
        `Order ${ord.id} is confirmed! Track society-coordinated delivery in your dashboard.`,
        "payment_confirmed"
      );
      showToast("Payment verified via server HMAC & order confirmed!");
      return { ok: true };
    } catch {
      return { ok: false, error: "Network error during payment verification." };
    }
  };

  const refundPayment = (paymentId: string, reason: string) => {
    const target = payments.find((p) => p.id === paymentId);
    if (!target) return;
    const nextPays = payments.map((p) =>
      p.id === paymentId ? { ...p, status: "refunded" as const } : p
    );
    setPayments(nextPays);
    persist(KEYS.payments, nextPays);

    const nextOrders = orders.map((o) =>
      o.id === target.customerOrderId ? { ...o, orderStatus: "refunded" as const } : o
    );
    setOrders(nextOrders);
    persist(KEYS.orders, nextOrders);
    addAudit("ISSUE_REFUND", "payment", paymentId, `Refunded ${formatINR(target.amount)}: ${reason}`);
    showToast("Refund processed and logged.");
  };

  const createBulkOrderFromCampaign = (campaignId: string) => {
    const camp = campaigns.find((c) => c.id === campaignId);
    const prod = products.find((p) => p.id === camp?.productId);
    if (!camp || !prod) return { ok: false, error: "Campaign not found." };

    const confirmedOrders = orders.filter(
      (o) => o.campaignId === campaignId && o.orderStatus === "confirmed"
    );
    const demand = aggregateBulkDemand(campaignId, interests);
    const totalQty =
      confirmedOrders.length > 0
        ? confirmedOrders.reduce((s, o) => s + o.quantity, 0)
        : Math.max(demand.totalUnits, camp.baseInterestedCount);

    const unitPrice = camp.negotiatedOfferPrice || prod.groupOfferPrice;
    const bulk: BulkOrder = {
      id: `bulk-${Date.now()}`,
      campaignId: camp.id,
      societyId: camp.societyId,
      vendorId: camp.vendorId || prod.vendorId,
      productId: prod.id,
      totalQuantity: totalQty,
      totalValue: totalQty * unitPrice,
      linkedCustomerOrderIds: confirmedOrders.map((o) => o.id),
      status: "sent_to_vendor",
      createdAt: new Date().toISOString(),
    };
    const next = [bulk, ...bulkOrders];
    setBulkOrders(next);
    persist(KEYS.bulkOrders, next);
    updateCampaignStatus(camp.id, "Fulfilment in progress");
    addAudit("CREATE_BULK_ORDER", "bulk_order", bulk.id, `Converted ${totalQty} units into Bulk PO ${bulk.id}`);
    showToast(`Bulk Order ${bulk.id} (${totalQty} units) sent to supplier!`);
    return { ok: true };
  };

  const updateBulkOrderStatus = (bulkOrderId: string, status: BulkOrder["status"]) => {
    const next = bulkOrders.map((b) => (b.id === bulkOrderId ? { ...b, status } : b));
    setBulkOrders(next);
    persist(KEYS.bulkOrders, next);
    addAudit("UPDATE_BULK_ORDER", "bulk_order", bulkOrderId, `Bulk PO status -> ${status}`);
    showToast(`Bulk Order status -> ${status}`);
  };

  const updateDeliveryStatus = (deliveryId: string, status: DeliveryStatus, note: string) => {
    const next = deliveries.map((d) =>
      d.id === deliveryId
        ? {
            ...d,
            status,
            events: [
              ...d.events,
              { status, note: note || `Status updated to ${status}`, recordedAt: new Date().toISOString() },
            ],
          }
        : d
    );
    setDeliveries(next);
    persist(KEYS.deliveries, next);
    const del = next.find((d) => d.id === deliveryId);
    if (del) {
      pushNotif(
        del.userId,
        `Delivery Update: ${status}`,
        `Unit ${del.apartmentNumber}: ${note || status}`,
        "delivery_update"
      );
    }
    showToast(`Delivery marked ${status}`);
  };

  const setDefaultPlatformFeePct = (pct: number) => {
    const clean = Math.min(25, Math.max(0, Number(pct)));
    setFeeState(clean);
    persist(KEYS.fee, clean);
    addAudit("UPDATE_PLATFORM_FEE", "platform_fees", "default", `Configured platform fee to ${clean}%`);
    showToast(`Platform fee configured to ${clean}%`);
  };

  const toggleUserActive = (userId: string) => {
    const next = users.map((u) => (u.id === userId ? { ...u, isActive: !u.isActive } : u));
    setUsers(next);
    persist(KEYS.users, next);
    addAudit("TOGGLE_USER_STATUS", "user", userId, "Toggled user account active state");
    showToast("User status updated.");
  };

  const createSupportTicket = (subject: string, description: string) => {
    const t: SupportTicket = {
      id: `tkt-${Date.now()}`,
      userId: currentUser.id,
      residentName: currentUser.fullName,
      subject,
      description,
      status: "open",
      createdAt: new Date().toISOString(),
    };
    const next = [t, ...tickets];
    setTickets(next);
    persist(KEYS.tickets, next);
    showToast("Support ticket created.");
  };

  const resolveSupportTicket = (ticketId: string) => {
    const next = tickets.map((t) =>
      t.id === ticketId ? { ...t, status: "resolved" as const } : t
    );
    setTickets(next);
    persist(KEYS.tickets, next);
    showToast("Ticket marked resolved.");
  };

  const markNotificationRead = (id: string) => {
    const next = notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n));
    setNotifications(next);
    persist(KEYS.notifs, next);
  };

  const markAllNotificationsRead = () => {
    const next = notifications.map((n) => ({ ...n, isRead: true }));
    setNotifications(next);
    persist(KEYS.notifs, next);
  };

  return (
    <SociebuyContext.Provider
      value={{
        users,
        currentUser,
        isAuthenticated,
        societies,
        vendors,
        products,
        campaigns,
        interests,
        quotations,
        bulkOrders,
        orders,
        payments,
        deliveries,
        wishlistProductIds,
        notifications,
        tickets,
        auditLogs,
        defaultPlatformFeePct,
        toastMessage,
        showToast,
        switchRole,
        login,
        register,
        sendPasswordReset,
        logout,
        registerSociety,
        verifySociety,
        joinSocietyByCode,
        updateResidentProfile,
        publishAnnouncement,
        toggleWishlist,
        addVendorProduct,
        toggleProductApproval,
        createCampaign,
        registerInterest,
        withdrawInterest,
        updateCampaignStatus,
        verifyVendor,
        submitQuotation,
        recordNegotiation,
        approveQuotationAndPublishOffer,
        createBulkOrderFromCampaign,
        updateBulkOrderStatus,
        acceptOfferAndCreateOrder,
        declineOffer,
        payOrderTestMode,
        refundPayment,
        updateDeliveryStatus,
        setDefaultPlatformFeePct,
        toggleUserActive,
        createSupportTicket,
        resolveSupportTicket,
        markNotificationRead,
        markAllNotificationsRead,
      }}
    >
      {children}
    </SociebuyContext.Provider>
  );
}

export function useSociebuy() {
  const ctx = useContext(SociebuyContext);
  if (!ctx) throw new Error("useSociebuy must be used within SociebuyProvider");
  return ctx;
}
