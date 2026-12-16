import { CityZone, SlotBlockName, WorkMode } from './user';

export type BookingState =
  | 'REQUESTED'
  | 'QUOTATION_SUBMITTED'
  | 'ACCEPTED'
  | 'ESCROW_FUNDED'
  | 'IN_PROGRESS'
  | 'SUBMITTED_FOR_APPROVAL'
  | 'COMPLETED_PAID'
  | 'DISPUTED'
  | 'RESOLVED';

export type BookingSource =
  | 'SERVICE_DIRECT'
  | 'TASK_QUOTATION'
  | 'B2B_SHIFT';

export interface ScopeSnapshot {
  title: string;
  deliverables: string[];
  scheduledDate: string;
  slotBlock: SlotBlockName;
  workMode: WorkMode;
  city: CityZone;
  areaLabel: string;
  /** Exact location details unlock only after ESCROW_FUNDED */
  exactAddressUnlocked: boolean;
  agreedAmountInr: number;
  platformFeeRate: number;
  cancellationPolicy: string;
  lockedAt: string;
}

export interface DeliverableSubmission {
  note: string;
  fileName: string;
  submittedAt: string;
}

export interface Review {
  id: string;
  bookingId: string;
  workerId: string;
  customerId: string;
  customerName: string;
  rating: number;
  communicationScore: number;
  punctualityScore: number;
  qualityScore: number;
  comment: string;
  createdAt: string;
}

export type DisputeReason =
  | 'Incomplete Work'
  | 'Scope Disagreement'
  | 'No-show'
  | 'Quality Mismatch';

export type DisputeResolutionStatus =
  | 'OPEN'
  | 'RESOLVED_REFUND_CUSTOMER'
  | 'RESOLVED_RELEASE_WORKER';

export interface DisputeCase {
  id: string;
  bookingId: string;
  raisedByUserId: string;
  raisedByName: string;
  reason: DisputeReason;
  description: string;
  evidenceNote: string;
  status: DisputeResolutionStatus;
  resolutionNote?: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface Booking {
  id: string;
  source: BookingSource;
  serviceId?: string;
  taskId?: string;
  workerId: string;
  workerName: string;
  workerSlug: string;
  customerId: string;
  customerName: string;
  title: string;
  workMode: WorkMode;
  city: CityZone;
  scheduledDate: string;
  slotBlock: SlotBlockName;
  amountInr: number;
  state: BookingState;
  scopeSnapshot: ScopeSnapshot;
  deliverable?: DeliverableSubmission;
  reviewId?: string;
  disputeId?: string;
  /** Timestamp recorded when worker performs a safety check-in on physical jobs */
  safetyCheckedInAt?: string;
  createdAt: string;
  updatedAt: string;
}
