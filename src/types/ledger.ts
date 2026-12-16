export type EscrowStatus = 'HELD_IN_ESCROW' | 'RELEASED' | 'REFUNDED';

export interface LedgerEntry {
  id: string;
  bookingId: string;
  bookingTitle: string;
  workerId: string;
  workerName: string;
  customerId: string;
  customerName: string;
  grossAmountInr: number;
  platformFeeInr: number;
  workerNetInr: number;
  commissionRate: number;
  status: EscrowStatus;
  invoiceNumber: string;
  isB2BInvoice: boolean;
  customerGstin?: string;
  createdAt: string;
  settledAt?: string;
}
