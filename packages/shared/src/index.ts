export enum UserRole {
  MSME = 'MSME',
  VALIDATOR = 'VALIDATOR',
  BUYER = 'BUYER',
  ADMIN = 'ADMIN'
}

export enum KycStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED'
}

export enum ProjectStatus {
  DRAFT = 'DRAFT',
  SUBMITTED = 'SUBMITTED',
  UNDER_REVIEW = 'UNDER_REVIEW',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
  MINTED = 'MINTED'
}

export enum CreditStatus {
  AVAILABLE = 'AVAILABLE',
  LISTED = 'LISTED',
  SOLD = 'SOLD',
  RETIRED = 'RETIRED'
}

export enum OrderStatus {
  PENDING = 'PENDING',
  CONFIRMED = 'CONFIRMED',
  COMPLETED = 'COMPLETED',
  CANCELLED = 'CANCELLED'
}

export enum SubscriptionStatus {
  ACTIVE = 'ACTIVE',
  PAUSED = 'PAUSED',
  CANCELLED = 'CANCELLED',
  EXPIRED = 'EXPIRED'
}

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  role: UserRole;
  kycStatus: KycStatus;
  walletAddress?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface Project {
  id: string;
  msmeId: string;
  title: string;
  description: string;
  methodology: string;
  estimatedCredits: number;
  status: ProjectStatus;
  ipfsHash?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CarbonCredit {
  id: string;
  projectId: string;
  tokenId?: string;
  amount: number;
  status: CreditStatus;
  ownerId: string;
  mintTxHash?: string;
  mintedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface MarketplaceListing {
  id: string;
  creditId: string;
  sellerId: string;
  pricePerUnit: number;
  quantityAvailable: number;
  listedAt: Date;
  isActive: boolean;
}

export interface SubscriptionPlan {
  id: string;
  planType: string;
  monthlyOffset: number;
  price: number;
  description: string;
}

export interface CreateProjectRequest {
  title: string;
  description: string;
  methodology: string;
  estimatedCredits: number;
  documents: File[];
}

export interface SubmitProjectRequest {
  projectId: string;
}

export interface ValidationRequest {
  projectId: string;
  status: 'APPROVED' | 'REJECTED';
  comments?: string;
}

export interface CreateListingRequest {
  creditId: string;
  pricePerUnit: number;
  quantity: number;
}

export interface PurchaseRequest {
  listingId: string;
  quantity: number;
}

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface JwtPayload {
  userId: string;
  email: string;
  role: UserRole;
}