export type UserRole =
  | "resident"
  | "society_admin"
  | "builder"
  | "vendor"
  | "platform_admin";

export type ProductCategoryName =
  | "Refrigerators"
  | "Washing machines"
  | "Televisions"
  | "Air conditioners"
  | "Furniture"
  | "Kitchen appliances"
  | "Electronics"
  | "Home essentials";

export type CampaignStatus =
  | "Draft"
  | "Open for interest"
  | "Negotiating"
  | "Offer ready"
  | "Awaiting confirmation"
  | "Confirmed"
  | "Payment in progress"
  | "Fulfilment in progress"
  | "Completed"
  | "Cancelled";

export type DeliveryStatus =
  | "Order confirmed"
  | "Processing"
  | "Packed"
  | "Dispatched"
  | "Out for delivery"
  | "Delivered"
  | "Delivery issue"
  | "Cancelled";

export interface UserAccount {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  role: UserRole;
  emailVerified: boolean;
  isActive: boolean;
  societyId?: string;
  apartmentNumber?: string;
  deliveryAddress?: string;
  createdAt: string;
}

export interface Society {
  id: string;
  name: string;
  builderName: string;
  address: string;
  city: string;
  state: string;
  pinCode: string;
  apartmentCount: number;
  handoverStatus: "Handed Over" | "Nearing Possession" | "Phase 1 Complete";
  expectedOccupancy: string;
  imageUrl: string;
  contactPerson: string;
  contactInfo: string;
  societyCode?: string;
  verificationStatus: "pending" | "verified" | "rejected";
  registeredResidentsCount: number;
  announcements: { id: string; title: string; body: string; createdAt: string }[];
  createdAt: string;
}

export interface Vendor {
  id: string;
  userId: string;
  businessName: string;
  gstin: string;
  city: string;
  officialEmail: string;
  phone: string;
  verificationStatus: "pending" | "verified" | "rejected";
  documentName?: string;
  rating: number;
  createdAt: string;
}

export interface Product {
  id: string;
  vendorId: string;
  name: string;
  brand: string;
  model: string;
  category: ProductCategoryName;
  description: string;
  imageUrl: string;
  standardRetailPrice: number;
  groupOfferPrice: number;
  warrantyInfo: string;
  availableQuantity: number;
  deliveryTerms: string;
  specifications: Record<string, string>;
  isApproved: boolean;
}

export interface CampaignOffer {
  id: string;
  campaignId: string;
  retailPrice: number;
  negotiatedPrice: number;
  platformFeePct: number;
  gstPct: number;
  deliveryCharge: number;
  warrantyTerms: string;
  deliveryTerms: string;
  acceptanceDeadline: string;
  publishedAt: string;
}

export interface Campaign {
  id: string;
  name: string;
  societyId: string;
  productId: string;
  vendorId?: string;
  startDate: string;
  endDate: string;
  targetBuyers: number;
  minOrderQuantity: number;
  baseInterestedCount: number;
  negotiatedOfferPrice?: number;
  platformFeePct: number;
  status: CampaignStatus;
  deliveryEstimate: string;
  offer?: CampaignOffer;
}

export interface CampaignInterest {
  id: string;
  campaignId: string;
  userId: string;
  residentLabel: string;
  societyId: string;
  quantity: number;
  status: "interested" | "withdrawn" | "accepted_offer" | "declined_offer";
  createdAt: string;
}

export interface NegotiationEntry {
  note: string;
  revisedUnitPrice: number;
  actor: string;
  createdAt: string;
}

export interface SupplierQuotation {
  id: string;
  campaignId: string;
  vendorId: string;
  productModel: string;
  unitPrice: number;
  quantity: number;
  taxPct: number;
  deliveryCharges: number;
  warrantyMonths: number;
  deliveryDays: number;
  paymentTerms: string;
  expiresAt: string;
  status: "submitted" | "negotiating" | "approved" | "rejected";
  negotiationHistory: NegotiationEntry[];
  createdAt: string;
}

export interface BulkOrder {
  id: string;
  campaignId: string;
  societyId: string;
  vendorId: string;
  productId: string;
  totalQuantity: number;
  totalValue: number;
  linkedCustomerOrderIds: string[];
  status: "created" | "sent_to_vendor" | "acknowledged" | "in_fulfilment" | "completed" | "cancelled";
  createdAt: string;
}

export interface CustomerOrder {
  id: string;
  idempotencyKey: string;
  userId: string;
  residentName: string;
  societyId: string;
  campaignId: string;
  productId: string;
  vendorId: string;
  quantity: number;
  apartmentNumber: string;
  deliveryAddress: string;
  retailTotal: number;
  negotiatedSubtotal: number;
  platformFee: number;
  taxAmount: number;
  deliveryCharge: number;
  finalPayableAmount: number;
  orderStatus: "awaiting_payment" | "confirmed" | "cancelled" | "refunded";
  createdAt: string;
}

export interface PaymentRecord {
  id: string;
  customerOrderId: string;
  userId: string;
  provider: "razorpay_test";
  providerOrderRef: string;
  providerPaymentRef?: string;
  amount: number;
  status: "initiated" | "verified_paid" | "failed" | "refunded";
  verifiedAt?: string;
  createdAt: string;
}

export interface DeliveryRecord {
  id: string;
  customerOrderId: string;
  userId: string;
  residentName: string;
  societyId: string;
  vendorId: string;
  productId: string;
  apartmentNumber: string;
  deliveryAddress: string;
  deliveryMode: "individual" | "society_coordinated";
  expectedDeliveryDate: string;
  status: DeliveryStatus;
  events: { status: DeliveryStatus; note: string; recordedAt: string }[];
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  eventType: string;
  channelNote: string;
  isRead: boolean;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  userId: string;
  residentName: string;
  subject: string;
  description: string;
  status: "open" | "in_progress" | "resolved";
  createdAt: string;
}

export interface AuditLog {
  id: string;
  actorRole: UserRole;
  actorName: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  createdAt: string;
}
