export type ProductStatus = 'ACTIVE' | 'DRAFT' | 'ARCHIVED';
export type EnquiryType = 'BUYER' | 'SUPPLIER' | 'SOURCING' | 'GENERAL';
export type EnquiryStatus = 'NEW' | 'IN_REVIEW' | 'CONTACTED' | 'QUOTED' | 'CLOSED' | 'SPAM';

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  icon: string | null;
  sortOrder: number;
  productCount?: number;
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  sku: string | null;
  shortDescription: string;
  description: string;
  origin: string | null;
  hsCode: string | null;
  unit: string;
  minOrderQty: string | null;
  packaging: string | null;
  incoterms: string | null;
  leadTime: string | null;
  imageUrl: string | null;
  gallery: string[];
  specs: ProductSpec[];
  featured: boolean;
  status: ProductStatus;
  categoryId: string | null;
  category: Category | null;
  createdAt: string;
  updatedAt: string;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export interface EnquiryActivity {
  id: string;
  type: string;
  message: string;
  fromStatus: EnquiryStatus | null;
  toStatus: EnquiryStatus | null;
  actor: string | null;
  createdAt: string;
}

export interface Enquiry {
  id: string;
  reference: string;
  type: EnquiryType;
  status: EnquiryStatus;
  fullName: string;
  email: string;
  phone: string | null;
  company: string | null;
  country: string | null;
  jobTitle: string | null;
  quantity: string | null;
  targetPrice: string | null;
  incoterm: string | null;
  destination: string | null;
  subject: string | null;
  message: string;
  source: string | null;
  adminNotes: string | null;
  createdAt: string;
  updatedAt: string;
  product: { id: string; name: string; slug: string } | null;
  activities?: EnquiryActivity[];
}

export interface SiteValue {
  title: string;
  description: string;
  icon?: string;
}

export interface SiteCapability {
  label: string;
  value: string;
  note?: string;
}

export interface SiteSocial {
  label: string;
  url: string;
  icon?: string;
}

export interface SiteSettings {
  companyName: string;
  legalName: string | null;
  tagline: string;
  intro: string | null;
  aboutText: string | null;
  mission: string | null;
  vision: string | null;
  values: SiteValue[];
  email: string | null;
  phone: string | null;
  whatsapp: string | null;
  addressLine: string | null;
  city: string | null;
  country: string | null;
  postalCode: string | null;
  socials: SiteSocial[];
  capabilities: SiteCapability[];
  updatedAt?: string;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: string;
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totals: {
    enquiries: number;
    openEnquiries: number;
    products: number;
    activeProducts: number;
  };
  statusCounts: Record<EnquiryStatus, number>;
  typeCounts: Record<EnquiryType, number>;
  series: Array<{ date: string; count: number }>;
  recent: Array<{
    id: string;
    reference: string;
    fullName: string;
    company: string | null;
    type: EnquiryType;
    status: EnquiryStatus;
    createdAt: string;
  }>;
}

export interface EnquiryInput {
  type: EnquiryType;
  fullName: string;
  email: string;
  phone?: string;
  company?: string;
  country?: string;
  jobTitle?: string;
  productId?: string;
  productSlug?: string;
  quantity?: string;
  targetPrice?: string;
  incoterm?: string;
  destination?: string;
  subject?: string;
  message: string;
  source?: string;
  honeypot?: string;
  consent: boolean;
}
