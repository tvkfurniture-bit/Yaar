import { CategoryTrack, ModerationStatus } from './service';
import { CityZone, SlotBlockName, WorkMode } from './user';

export type TaskStatus = 'OPEN' | 'IN_SELECTION' | 'ASSIGNED' | 'CLOSED';

export type TaskApplicationStatus =
  | 'PENDING'
  | 'SHORTLISTED'
  | 'ACCEPTED'
  | 'REJECTED';

export interface TaskApplication {
  id: string;
  taskId: string;
  workerId: string;
  workerName: string;
  workerSlug: string;
  workerAvatar: string;
  workerRating: number;
  quotedPriceInr: number;
  expectedCompletionDate: string;
  proposalMessage: string;
  attachedPortfolioIds: string[];
  status: TaskApplicationStatus;
  submittedAt: string;
}

export type TaskScheduleType = 'IMMEDIATE' | 'SCHEDULED' | 'MULTI_DAY';

export type TaskBudgetType = 'FIXED' | 'PER_DAY' | 'HOURLY';

export interface MarketplaceTask {
  id: string;
  customerId: string;
  customerName: string;
  isBusinessShift: boolean;
  title: string;
  description: string;
  categoryId: string;
  categoryName: string;
  track: CategoryTrack;
  workMode: WorkMode;
  city: CityZone;
  /** Masked area/neighborhood shown publicly; exact address unlocked post-escrow */
  areaLabel: string;
  scheduleType: TaskScheduleType;
  scheduledDate: string;
  durationDays: number;
  slotBlock: SlotBlockName;
  budgetType: TaskBudgetType;
  budgetInr: number;
  headcountRequired: number;
  assignedWorkerIds: string[];
  skillsRequired: string[];
  customAttributes: Record<string, string>;
  safetyChecked: boolean;
  status: TaskStatus;
  moderationStatus: ModerationStatus;
  createdAt: string;
}
