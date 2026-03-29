export type DocumentType = "aadhar" | "driving_license" | "pan" | "passport";

export interface ExtractedData {
  id: string;
  dob: string;
  name?: string;
  gender?: string;
  address?: string;
  issueDate?: string;
  expiryDate?: string;
  documentType: DocumentType;
}

export interface User {
  id: string;
  email: string;
}

export interface StoredID {
  id: string;
  name: string;
  randomId: string;
  dateOfBirth: string;
  age: number;
  documentImage: string;
  createdAt: string;
  ageProof?: string;
  idOwnershipProof?: string;
}

export interface UserData {
  isLoggedIn: boolean;
  userId?: string;
  email?: string;
  storedIds: StoredID[];
  isGeneratingProof: boolean;
  user?: User;
  randomId?: string;
  extractedId?: string;
  dateOfBirth?: string;
  age?: number;
  documentImage?: string;
  ageProof?: string;
  idOwnershipProof?: string;
  proofError?: string;
  extractedData?: ExtractedData;
}

export type AuthView = 'login' | 'signup' | 'forgot-password' | 'reset-password';

export interface ZkProofData {
  type: 'age' | 'idOwnership';
  proofJson: string;
  publicInput: {
    idHash: string;
    age: number;
    timestamp: number;
  };
  publicOutput: string;
}