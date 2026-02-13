export type UserRole = 'msme' | 'validator' | 'buyer' | null;

export interface User {
  id: string;
  name: string;
  role: UserRole;
  balance: number; // In USD
  carbonCredits: number; // Quantity held
}

export type ProjectStatus = 'draft' | 'pending_validation' | 'approved' | 'rejected' | 'listed';

export interface Project {
  id: string;
  ownerId: string;
  title: string;
  description: string;
  location: string;
  tonnage: number;
  type: 'Forestry' | 'Solar' | 'Wind' | 'Biomass';
  status: ProjectStatus;
  pricePerTon?: number;
  vintage: string;
  validationNotes?: string;
  imageUrl: string;
}

export interface Transaction {
  id: string;
  date: string;
  type: 'submission' | 'validation' | 'purchase' | 'retirement';
  amount: number; // tons
  price?: number; // total USD
  projectId: string;
  projectTitle: string;
}
