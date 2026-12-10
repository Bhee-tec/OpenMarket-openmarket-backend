import { VendorStatus } from "@prisma/client";

export interface VendorProfile {
  id: string;
  userId: string;
  businessName: string;
  slug: string;
  description: string | null;
  logo: string | null;
  banner: string | null;
  email: string;
  phone: string;
  address: string | null;
  status: VendorStatus;
  commissionRate: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface VendorApplicationInput {
  businessName: string;
  description?: string;
  email: string;
  phone: string;
  address?: string;
}

export interface UpdateVendorInput {
  businessName?: string;
  description?: string;
  logo?: string | null;
  banner?: string | null;
  email?: string;
  phone?: string;
  address?: string;
}