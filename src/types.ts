export type TransactionStatus = 'Pending' | 'Completed' | 'Cancelled';
export type ConversionType = 'AED → PKR' | 'PKR → AED';

export interface Transaction {
  id: string;
  transactionId: string;
  sentBy: string;
  receivedBy: string;
  contactNumber: string;
  amount: number;
  rate: number;
  total: number;
  status: TransactionStatus;
  conversionType: ConversionType;
  date: string; // ISO string
}

export type DateFilter = 'All' | 'Daily' | 'Weekly' | 'Monthly' | 'Yearly';

export interface UserProfile {
  id: string;
  fullName: string;
  email: string;
  createdAt: string;
  driveConnected?: boolean;
  backupFolderName?: string;
}
