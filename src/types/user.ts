export type PersonaId =
  | 'guest'
  | 'worker-priya'
  | 'customer-rahul'
  | 'business-techcorp'
  | 'admin-super';

export type UserRole = 'GUEST' | 'WORKER' | 'CUSTOMER' | 'BUSINESS' | 'ADMIN';

export type AccountMode = 'EARN' | 'HIRE' | 'BOTH' | 'ADMIN';

export type WorkMode = 'REMOTE' | 'ONSITE' | 'HYBRID';

export type CityZone = 'Kolkata' | 'Bengaluru' | 'Pune' | 'Remote';

export type VerificationTier =
  | 'UNVERIFIED'
  | 'BASIC_IDENTITY'
  | 'CREDENTIALS_CHECKED';

export type KYCStatus = 'PENDING' | 'APPROVED' | 'REJECTED';

export type DayOfWeek = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';

export type SlotBlockName = 'morning' | 'afternoon' | 'evening';

export interface WeeklySlotBlock {
  day: DayOfWeek;
  morning: boolean;
  afternoon: boolean;
  evening: boolean;
}

export interface AvailabilityConfig {
  isOnline: boolean;
  mode: WorkMode;
  serviceRadiusKm: number;
  weeklyBlocks: WeeklySlotBlock[];
  /** ISO dates (YYYY-MM-DD) manually blocked by the worker */
  unavailableDates: string[];
  updatedAt: string;
}

export interface PortfolioItem {
  id: string;
  title: string;
  category: string;
  summary: string;
  imageUrl: string;
  /** Distinguishes HIREME-verified delivery evidence from self-uploaded samples */
  verifiedByPlatform: boolean;
  createdAt: string;
}

export interface KYCRecord {
  id: string;
  userId: string;
  userName: string;
  documentType: 'Aadhaar (Masked)' | 'Student ID' | 'PAN Card' | 'Trade License';
  maskedNumber: string;
  status: KYCStatus;
  submittedAt: string;
  reviewedAt?: string;
  notes?: string;
}

export interface WorkerNotificationPrefs {
  instantTaskAlerts: boolean;
  bookingReminders: boolean;
  payoutNotifications: boolean;
  charterSafetyCheckIn: boolean;
}

export interface WorkerProfile {
  slug: string;
  headline: string;
  bio: string;
  city: CityZone;
  languages: string[];
  education: string;
  skills: string[];
  hourlyRateInr: number;
  dayRateInr: number;
  responseTimeLabel: string;
  verificationTier: VerificationTier;
  rating: number;
  reviewCount: number;
  completedJobs: number;
  availability: AvailabilityConfig;
  portfolio: PortfolioItem[];
  charterEmergencyContact: string;
  notificationPrefs: WorkerNotificationPrefs;
}

export interface CustomerAddress {
  id: string;
  label: string;
  city: CityZone;
  /** Area/neighborhood only; exact street address remains masked until booking escrow confirmation */
  area: string;
  landmark: string;
  isDefault: boolean;
}

export interface CustomerNotificationPrefs {
  quotationAlerts: boolean;
  escrowUpdates: boolean;
  deliverableAlerts: boolean;
}

export interface InquiryMessage {
  id: string;
  workerId: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  text: string;
  createdAt: string;
}

export interface User {
  id: string;
  personaId: PersonaId;
  name: string;
  email: string;
  phoneMasked: string;
  role: UserRole;
  activeMode: AccountMode;
  avatarUrl: string;
  city: CityZone;
  suspended: boolean;
  createdAt: string;
  companyName?: string;
  gstin?: string;
  savedAddresses?: CustomerAddress[];
  preferredPaymentRail?: 'UPI' | 'NETBANKING' | 'CARD';
  customerNotificationPrefs?: CustomerNotificationPrefs;
  workerProfile?: WorkerProfile;
}
