import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  Booking,
  CategoryDefinition,
  CityZone,
  CustomerAddress,
  CustomerNotificationPrefs,
  DayOfWeek,
  DisputeCase,
  DisputeReason,
  InquiryMessage,
  KYCRecord,
  LedgerEntry,
  MarketplaceTask,
  ModerationStatus,
  PlatformConfig,
  PortfolioItem,
  Review,
  ServicePackage,
  SlotBlockName,
  TaskApplication,
  User,
  UserRole,
  WorkerNotificationPrefs,
  WorkerProfile,
  WorkMode,
} from '../types';
import { MOCK_CATEGORIES } from '../data/mockCategories';
import { MOCK_KYC_QUEUE, MOCK_USERS } from '../data/mockWorkers';
import { MOCK_SERVICES } from '../data/mockServices';
import { MOCK_APPLICATIONS, MOCK_TASKS } from '../data/mockTasks';
import {
  MOCK_BOOKINGS,
  MOCK_DISPUTES,
  MOCK_LEDGER,
  MOCK_REVIEWS,
} from '../data/mockBookings';
import { calculateUnitEconomics } from '../utils/currency';
import { checkWorkerSlotConflict } from '../utils/date';
import { clearStorage, loadFromStorage, saveToStorage } from '../utils/storage';
import { useNotifications } from './NotificationContext';

interface PersistedMarketplaceState {
  users: User[];
  categories: CategoryDefinition[];
  services: ServicePackage[];
  tasks: MarketplaceTask[];
  applications: TaskApplication[];
  bookings: Booking[];
  reviews: Review[];
  ledger: LedgerEntry[];
  disputes: DisputeCase[];
  kycQueue: KYCRecord[];
  inquiries: InquiryMessage[];
  config: PlatformConfig;
}

const INITIAL_INQUIRIES: InquiryMessage[] = [
  {
    id: 'inq-1',
    workerId: 'user-priya',
    senderId: 'user-rahul',
    senderName: 'Rahul Sen',
    senderRole: 'CUSTOMER',
    text: 'Hi Priya, can you also validate 15-digit GSTIN formats in the Excel sheet before creating state pivots?',
    createdAt: '2025-05-12T10:15:00Z',
  },
  {
    id: 'inq-2',
    workerId: 'user-priya',
    senderId: 'user-priya',
    senderName: 'Priya Sharma',
    senderRole: 'WORKER',
    text: 'Yes! I include regex GSTIN validation and highlight invalid rows on a separate QA tab within the same 24-hour turnaround.',
    createdAt: '2025-05-12T10:22:00Z',
  },
];

const INITIAL_STATE: PersistedMarketplaceState = {
  users: MOCK_USERS,
  categories: MOCK_CATEGORIES,
  services: MOCK_SERVICES,
  tasks: MOCK_TASKS,
  applications: MOCK_APPLICATIONS,
  bookings: MOCK_BOOKINGS,
  reviews: MOCK_REVIEWS,
  ledger: MOCK_LEDGER,
  disputes: MOCK_DISPUTES,
  kycQueue: MOCK_KYC_QUEUE,
  inquiries: INITIAL_INQUIRIES,
  config: {
    commissionRate: 0.1,
    activeCities: { Kolkata: true, Bengaluru: true, Pune: true },
    escrowAutoProtect: true,
    zeroWorkerApplicationFee: true,
    enableB2BWorkforce: true,
  },
};

export interface ReviewInput {
  rating: number;
  communicationScore: number;
  punctualityScore: number;
  qualityScore: number;
  comment: string;
}

interface MarketplaceContextValue extends PersistedMarketplaceState {
  toggleWorkerOnline: (workerId: string) => void;
  updateWorkerProfile: (workerId: string, patch: Partial<WorkerProfile>) => void;
  updateWorkerNotificationPrefs: (
    workerId: string,
    prefs: Partial<WorkerNotificationPrefs>
  ) => void;
  updateServiceRadius: (workerId: string, radiusKm: number) => void;
  toggleWorkerSlotBlock: (
    workerId: string,
    day: DayOfWeek,
    block: SlotBlockName
  ) => void;
  toggleWorkerBlockedDate: (workerId: string, isoDate: string) => void;
  setWorkerWorkMode: (workerId: string, mode: WorkMode) => void;
  addPortfolioItem: (
    workerId: string,
    item: Omit<PortfolioItem, 'id' | 'createdAt'>
  ) => void;
  deletePortfolioItem: (workerId: string, itemId: string) => void;
  createService: (
    service: Omit<ServicePackage, 'id' | 'rating' | 'bookingsCount' | 'createdAt'>
  ) => void;
  updateService: (serviceId: string, patch: Partial<ServicePackage>) => void;
  toggleServiceActive: (serviceId: string) => void;
  moderateService: (serviceId: string, status: ModerationStatus) => void;
  postTask: (
    task: Omit<
      MarketplaceTask,
      'id' | 'status' | 'moderationStatus' | 'createdAt' | 'assignedWorkerIds'
    >
  ) => MarketplaceTask;
  moderateTask: (taskId: string, status: ModerationStatus) => void;
  submitQuotation: (
    app: Omit<TaskApplication, 'id' | 'status' | 'submittedAt'>
  ) => void;
  shortlistApplication: (applicationId: string) => void;
  acceptQuotationAndCreateBooking: (applicationId: string) => Booking | null;
  createDirectServiceBooking: (params: {
    service: ServicePackage;
    customer: User;
    scheduledDate: string;
    slotBlock: SlotBlockName;
    areaLabel?: string;
  }) => Booking | null;
  fundBookingEscrow: (bookingId: string) => void;
  startBookingWork: (bookingId: string) => void;
  recordSafetyCheckIn: (bookingId: string) => void;
  submitBookingDeliverable: (
    bookingId: string,
    note: string,
    fileName: string
  ) => void;
  approveAndReleasePayment: (bookingId: string, reviewInput: ReviewInput) => void;
  raiseDispute: (params: {
    bookingId: string;
    raisedByUserId: string;
    raisedByName: string;
    reason: DisputeReason;
    description: string;
    evidenceNote: string;
  }) => void;
  resolveDispute: (
    disputeId: string,
    outcome: 'RESOLVED_REFUND_CUSTOMER' | 'RESOLVED_RELEASE_WORKER',
    resolutionNote: string
  ) => void;
  releaseAdminPayout: (ledgerId: string) => void;
  reviewKYC: (kycId: string, status: 'APPROVED' | 'REJECTED') => void;
  toggleUserSuspended: (userId: string) => void;
  addCategory: (cat: CategoryDefinition) => void;
  toggleCategoryActive: (categoryId: string) => void;
  updateConfig: (patch: Partial<PlatformConfig>) => void;
  addCustomerAddress: (
    customerId: string,
    address: Omit<CustomerAddress, 'id'>
  ) => void;
  removeCustomerAddress: (customerId: string, addressId: string) => void;
  updateCustomerSettings: (
    customerId: string,
    patch: {
      preferredPaymentRail?: 'UPI' | 'NETBANKING' | 'CARD';
      customerNotificationPrefs?: CustomerNotificationPrefs;
    }
  ) => void;
  sendInquiryMessage: (params: {
    workerId: string;
    senderId: string;
    senderName: string;
    senderRole: UserRole;
    text: string;
  }) => void;
  registerWorkerOnboarding: (params: {
    name: string;
    city: CityZone;
    headline: string;
    skills: string[];
    hourlyRateInr: number;
    workMode: WorkMode;
  }) => User;
  resetDemoData: () => void;
}

const MarketplaceContext = createContext<MarketplaceContextValue | undefined>(
  undefined
);

export const MarketplaceProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<PersistedMarketplaceState>(() =>
    loadFromStorage(INITIAL_STATE)
  );
  const { notify } = useNotifications();

  useEffect(() => {
    saveToStorage(state);
  }, [state]);

  const toggleWorkerOnline = (workerId: string) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === workerId && u.workerProfile
          ? {
              ...u,
              workerProfile: {
                ...u.workerProfile,
                availability: {
                  ...u.workerProfile.availability,
                  isOnline: !u.workerProfile.availability.isOnline,
                  updatedAt: new Date().toISOString(),
                },
              },
            }
          : u
      ),
    }));
    notify(
      'Availability Status Synced',
      'Live discoverability updated across public profile & talent directory.'
    );
  };

  const updateWorkerProfile = (
    workerId: string,
    patch: Partial<WorkerProfile>
  ) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === workerId && u.workerProfile
          ? { ...u, workerProfile: { ...u.workerProfile, ...patch } }
          : u
      ),
    }));
    notify(
      'Profile Updated',
      'Your professional bio, skills, and rates are live.'
    );
  };

  const updateWorkerNotificationPrefs = (
    workerId: string,
    prefs: Partial<WorkerNotificationPrefs>
  ) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === workerId && u.workerProfile
          ? {
              ...u,
              workerProfile: {
                ...u.workerProfile,
                notificationPrefs: {
                  ...u.workerProfile.notificationPrefs,
                  ...prefs,
                },
              },
            }
          : u
      ),
    }));
    notify('Preferences Saved', 'Notification & Charter preferences updated.');
  };

  const updateServiceRadius = (workerId: string, radiusKm: number) => {
    const clamped = Math.min(50, Math.max(2, Math.round(radiusKm)));
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === workerId && u.workerProfile
          ? {
              ...u,
              workerProfile: {
                ...u.workerProfile,
                availability: {
                  ...u.workerProfile.availability,
                  serviceRadiusKm: clamped,
                  updatedAt: new Date().toISOString(),
                },
              },
            }
          : u
      ),
    }));
    notify('Service Radius Updated', `Local discovery radius set to ${clamped} km.`);
  };

  const toggleWorkerSlotBlock = (
    workerId: string,
    day: DayOfWeek,
    block: SlotBlockName
  ) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => {
        if (u.id !== workerId || !u.workerProfile) return u;
        return {
          ...u,
          workerProfile: {
            ...u.workerProfile,
            availability: {
              ...u.workerProfile.availability,
              weeklyBlocks: u.workerProfile.availability.weeklyBlocks.map((wb) =>
                wb.day === day ? { ...wb, [block]: !wb[block] } : wb
              ),
              updatedAt: new Date().toISOString(),
            },
          },
        };
      }),
    }));
  };

  const toggleWorkerBlockedDate = (workerId: string, isoDate: string) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => {
        if (u.id !== workerId || !u.workerProfile) return u;
        const current = u.workerProfile.availability.unavailableDates;
        const nextDates = current.includes(isoDate)
          ? current.filter((d) => d !== isoDate)
          : [...current, isoDate];
        return {
          ...u,
          workerProfile: {
            ...u.workerProfile,
            availability: {
              ...u.workerProfile.availability,
              unavailableDates: nextDates,
              updatedAt: new Date().toISOString(),
            },
          },
        };
      }),
    }));
    notify('Calendar Updated', `Updated availability override for ${isoDate}.`);
  };

  const setWorkerWorkMode = (workerId: string, mode: WorkMode) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === workerId && u.workerProfile
          ? {
              ...u,
              workerProfile: {
                ...u.workerProfile,
                availability: {
                  ...u.workerProfile.availability,
                  mode,
                  updatedAt: new Date().toISOString(),
                },
              },
            }
          : u
      ),
    }));
    notify('Work Mode Updated', `Discoverability set to ${mode}.`);
  };

  const addPortfolioItem = (
    workerId: string,
    item: Omit<PortfolioItem, 'id' | 'createdAt'>
  ) => {
    const newItem: PortfolioItem = {
      ...item,
      id: `port-${Date.now()}`,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === workerId && u.workerProfile
          ? {
              ...u,
              workerProfile: {
                ...u.workerProfile,
                portfolio: [newItem, ...u.workerProfile.portfolio],
              },
            }
          : u
      ),
    }));
    notify('Portfolio Added', `"${newItem.title}" published to your showcase.`);
  };

  const deletePortfolioItem = (workerId: string, itemId: string) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === workerId && u.workerProfile
          ? {
              ...u,
              workerProfile: {
                ...u.workerProfile,
                portfolio: u.workerProfile.portfolio.filter(
                  (item) => item.id !== itemId
                ),
              },
            }
          : u
      ),
    }));
    notify('Portfolio Item Removed', 'Showcase updated.', 'info');
  };

  const createService: MarketplaceContextValue['createService'] = (service) => {
    const newSvc: ServicePackage = {
      ...service,
      id: `svc-${Date.now()}`,
      rating: 5.0,
      bookingsCount: 0,
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({ ...prev, services: [newSvc, ...prev.services] }));
    notify('Service Published', `"${newSvc.title}" is now live in the catalog.`);
  };

  const updateService = (serviceId: string, patch: Partial<ServicePackage>) => {
    setState((prev) => ({
      ...prev,
      services: prev.services.map((s) =>
        s.id === serviceId ? { ...s, ...patch } : s
      ),
    }));
    notify('Service Package Updated', 'Changes synced to the public catalog.');
  };

  const toggleServiceActive = (serviceId: string) => {
    setState((prev) => ({
      ...prev,
      services: prev.services.map((s) =>
        s.id === serviceId ? { ...s, active: !s.active } : s
      ),
    }));
  };

  const moderateService = (serviceId: string, status: ModerationStatus) => {
    setState((prev) => ({
      ...prev,
      services: prev.services.map((s) =>
        s.id === serviceId ? { ...s, moderationStatus: status } : s
      ),
    }));
    notify('Service Moderated', `Package moderation status set to ${status}.`);
  };

  const postTask: MarketplaceContextValue['postTask'] = (taskInput) => {
    const newTask: MarketplaceTask = {
      ...taskInput,
      id: `task-${Date.now()}`,
      status: 'OPEN',
      moderationStatus: 'APPROVED',
      assignedWorkerIds: [],
      createdAt: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({ ...prev, tasks: [newTask, ...prev.tasks] }));
    notify(
      'Task Published Live',
      'Matching professionals can now inspect your requirement and submit quotations.'
    );
    return newTask;
  };

  const moderateTask = (taskId: string, status: ModerationStatus) => {
    setState((prev) => ({
      ...prev,
      tasks: prev.tasks.map((t) =>
        t.id === taskId ? { ...t, moderationStatus: status } : t
      ),
    }));
    notify('Task Moderation Updated', `Task marked as ${status}.`);
  };

  const submitQuotation: MarketplaceContextValue['submitQuotation'] = (
    appInput
  ) => {
    const existing = state.applications.find(
      (a) => a.taskId === appInput.taskId && a.workerId === appInput.workerId
    );
    if (existing) {
      notify(
        'Quotation Already Submitted',
        'You have already applied to this task.',
        'warning'
      );
      return;
    }

    const newApp: TaskApplication = {
      ...appInput,
      id: `app-${Date.now()}`,
      status: 'PENDING',
      submittedAt: new Date().toISOString().slice(0, 10),
    };

    setState((prev) => ({
      ...prev,
      applications: [newApp, ...prev.applications],
      tasks: prev.tasks.map((t) =>
        t.id === appInput.taskId && t.status === 'OPEN'
          ? { ...t, status: 'IN_SELECTION' }
          : t
      ),
    }));

    notify(
      'Quotation Submitted (Zero Fee)',
      'Your proposal has been sent to the customer with ₹0 application fee.'
    );
  };

  const shortlistApplication = (applicationId: string) => {
    setState((prev) => ({
      ...prev,
      applications: prev.applications.map((a) =>
        a.id === applicationId
          ? {
              ...a,
              status: a.status === 'SHORTLISTED' ? 'PENDING' : 'SHORTLISTED',
            }
          : a
      ),
    }));
    notify('Roster Updated', 'Applicant shortlist status updated.');
  };

  const acceptQuotationAndCreateBooking = (
    applicationId: string
  ): Booking | null => {
    const application = state.applications.find((a) => a.id === applicationId);
    if (!application) return null;
    const task = state.tasks.find((t) => t.id === application.taskId);
    if (!task) return null;

    const nowIso = new Date().toISOString();
    const todayDate = nowIso.slice(0, 10);

    const newBooking: Booking = {
      id: `bk-${Date.now()}`,
      source: task.isBusinessShift ? 'B2B_SHIFT' : 'TASK_QUOTATION',
      taskId: task.id,
      workerId: application.workerId,
      workerName: application.workerName,
      workerSlug: application.workerSlug,
      customerId: task.customerId,
      customerName: task.customerName,
      title: task.title,
      workMode: task.workMode,
      city: task.city,
      scheduledDate: task.scheduledDate,
      slotBlock: task.slotBlock,
      amountInr: application.quotedPriceInr,
      state: 'ACCEPTED',
      scopeSnapshot: {
        title: task.title,
        deliverables: [
          task.description.slice(0, 120),
          `Target completion: ${application.expectedCompletionDate}`,
        ],
        scheduledDate: task.scheduledDate,
        slotBlock: task.slotBlock,
        workMode: task.workMode,
        city: task.city,
        areaLabel: task.areaLabel,
        exactAddressUnlocked: false,
        agreedAmountInr: application.quotedPriceInr,
        platformFeeRate: state.config.commissionRate,
        cancellationPolicy: 'Protected by HIREME Milestone Escrow Charter.',
        lockedAt: nowIso,
      },
      createdAt: todayDate,
      updatedAt: todayDate,
    };

    setState((prev) => {
      const updatedTasks = prev.tasks.map((t) => {
        if (t.id !== task.id) return t;
        const nextAssigned = Array.from(
          new Set([...t.assignedWorkerIds, application.workerId])
        );
        const isFilled = nextAssigned.length >= t.headcountRequired;
        return {
          ...t,
          assignedWorkerIds: nextAssigned,
          status: isFilled ? ('ASSIGNED' as const) : ('IN_SELECTION' as const),
        };
      });

      const updatedApps = prev.applications.map((a) => {
        if (a.id === application.id) return { ...a, status: 'ACCEPTED' as const };
        if (a.taskId === task.id && task.headcountRequired === 1) {
          return { ...a, status: 'REJECTED' as const };
        }
        return a;
      });

      return {
        ...prev,
        tasks: updatedTasks,
        applications: updatedApps,
        bookings: [newBooking, ...prev.bookings],
      };
    });

    notify(
      'Quotation Accepted & Scope Locked',
      'Proceed to fund simulated escrow to activate the booking.'
    );
    return newBooking;
  };

  const createDirectServiceBooking: MarketplaceContextValue['createDirectServiceBooking'] =
    ({ service, customer, scheduledDate, slotBlock, areaLabel }) => {
      const worker = state.users.find((u) => u.id === service.workerId);
      const conflict = checkWorkerSlotConflict({
        worker,
        bookings: state.bookings,
        scheduledDate,
        slotBlock,
      });

      if (conflict.hasConflict) {
        notify('Slot Unavailable', conflict.reason, 'error');
        return null;
      }

      const nowIso = new Date().toISOString();
      const todayDate = nowIso.slice(0, 10);

      const newBooking: Booking = {
        id: `bk-${Date.now()}`,
        source: 'SERVICE_DIRECT',
        serviceId: service.id,
        workerId: service.workerId,
        workerName: service.workerName,
        workerSlug: service.workerSlug,
        customerId: customer.id,
        customerName: customer.name,
        title: service.title,
        workMode: service.workMode,
        city: service.city,
        scheduledDate,
        slotBlock,
        amountInr: service.priceInr,
        state: 'ACCEPTED',
        scopeSnapshot: {
          title: service.title,
          deliverables: service.deliverables,
          scheduledDate,
          slotBlock,
          workMode: service.workMode,
          city: service.city,
          areaLabel:
            areaLabel ||
            (service.workMode === 'REMOTE'
              ? 'Pan-India Remote'
              : `${service.city} Service Zone`),
          exactAddressUnlocked: false,
          agreedAmountInr: service.priceInr,
          platformFeeRate: state.config.commissionRate,
          cancellationPolicy: service.cancellationPolicy,
          lockedAt: nowIso,
        },
        createdAt: todayDate,
        updatedAt: todayDate,
      };

      setState((prev) => ({
        ...prev,
        bookings: [newBooking, ...prev.bookings],
        services: prev.services.map((s) =>
          s.id === service.id ? { ...s, bookingsCount: s.bookingsCount + 1 } : s
        ),
      }));

      notify(
        'Service Booking Created',
        'Scope locked. Complete simulated escrow funding to confirm.'
      );
      return newBooking;
    };

  const fundBookingEscrow = (bookingId: string) => {
    const booking = state.bookings.find((b) => b.id === bookingId);
    if (!booking) return;

    const alreadyFunded = state.ledger.some((l) => l.bookingId === bookingId);
    if (alreadyFunded) return;

    const customer = state.users.find((u) => u.id === booking.customerId);
    const econ = calculateUnitEconomics(
      booking.amountInr,
      state.config.commissionRate
    );
    const todayDate = new Date().toISOString().slice(0, 10);

    const newLedgerEntry: LedgerEntry = {
      id: `led-${Date.now()}`,
      bookingId: booking.id,
      bookingTitle: booking.title,
      workerId: booking.workerId,
      workerName: booking.workerName,
      customerId: booking.customerId,
      customerName: booking.customerName,
      grossAmountInr: econ.grossAmount,
      platformFeeInr: econ.platformFee,
      workerNetInr: econ.workerNet,
      commissionRate: state.config.commissionRate,
      status: 'HELD_IN_ESCROW',
      invoiceNumber: `INV-HM-2025-${Math.floor(1000 + Math.random() * 9000)}`,
      isB2BInvoice: customer?.role === 'BUSINESS',
      customerGstin: customer?.gstin,
      createdAt: todayDate,
    };

    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              state: 'ESCROW_FUNDED',
              scopeSnapshot: {
                ...b.scopeSnapshot,
                exactAddressUnlocked: true,
              },
              updatedAt: todayDate,
            }
          : b
      ),
      ledger: [newLedgerEntry, ...prev.ledger],
    }));

    notify(
      'Simulated Escrow Funded',
      `₹${econ.grossAmount.toLocaleString('en-IN')} held safely in HIREME Escrow.`
    );
  };

  const startBookingWork = (bookingId: string) => {
    const todayDate = new Date().toISOString().slice(0, 10);
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId ? { ...b, state: 'IN_PROGRESS', updatedAt: todayDate } : b
      ),
    }));
    notify('Work Started', 'Booking transitioned to In Progress.');
  };

  const recordSafetyCheckIn = (bookingId: string) => {
    const nowIso = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId ? { ...b, safetyCheckedInAt: nowIso } : b
      ),
    }));
    notify(
      'Charter Safety Check-In Logged',
      'Your emergency contact & HIREME trust log received your live check-in.',
      'info'
    );
  };

  const submitBookingDeliverable = (
    bookingId: string,
    note: string,
    fileName: string
  ) => {
    const nowIso = new Date().toISOString();
    const todayDate = nowIso.slice(0, 10);
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              state: 'SUBMITTED_FOR_APPROVAL',
              deliverable: {
                note: note.trim() || 'Milestone deliverable uploaded.',
                fileName: fileName.trim() || 'deliverable-package.pdf',
                submittedAt: nowIso,
              },
              updatedAt: todayDate,
            }
          : b
      ),
    }));
    notify(
      'Deliverable Submitted',
      'Customer notified to inspect work and release escrow payout.'
    );
  };

  const approveAndReleasePayment = (
    bookingId: string,
    reviewInput: ReviewInput
  ) => {
    const booking = state.bookings.find((b) => b.id === bookingId);
    if (!booking) return;

    const todayDate = new Date().toISOString().slice(0, 10);
    const reviewId = `rev-${Date.now()}`;

    const newReview: Review = {
      id: reviewId,
      bookingId: booking.id,
      workerId: booking.workerId,
      customerId: booking.customerId,
      customerName: booking.customerName,
      rating: reviewInput.rating,
      communicationScore: reviewInput.communicationScore,
      punctualityScore: reviewInput.punctualityScore,
      qualityScore: reviewInput.qualityScore,
      comment: reviewInput.comment,
      createdAt: todayDate,
    };

    setState((prev) => {
      const nextReviews = [newReview, ...prev.reviews];
      const updatedUsers = prev.users.map((u) => {
        if (u.id !== booking.workerId || !u.workerProfile) return u;
        const previousTotalCount = u.workerProfile.reviewCount;
        const previousSum = u.workerProfile.rating * previousTotalCount;
        const newCount = previousTotalCount + 1;
        const nextAvg = Number(
          ((previousSum + reviewInput.rating) / newCount).toFixed(2)
        );
        return {
          ...u,
          workerProfile: {
            ...u.workerProfile,
            rating: nextAvg,
            reviewCount: newCount,
            completedJobs: u.workerProfile.completedJobs + 1,
          },
        };
      });

      const updatedLedger = prev.ledger.map((l) =>
        l.bookingId === bookingId
          ? { ...l, status: 'RELEASED' as const, settledAt: todayDate }
          : l
      );

      const updatedBookings = prev.bookings.map((b) =>
        b.id === bookingId
          ? {
              ...b,
              state: 'COMPLETED_PAID' as const,
              reviewId,
              updatedAt: todayDate,
            }
          : b
      );

      return {
        ...prev,
        users: updatedUsers,
        reviews: nextReviews,
        ledger: updatedLedger,
        bookings: updatedBookings,
      };
    });

    notify(
      'Payment Released & Review Published',
      'Net settlement credited to worker ledger and reputation updated.'
    );
  };

  const raiseDispute: MarketplaceContextValue['raiseDispute'] = ({
    bookingId,
    raisedByUserId,
    raisedByName,
    reason,
    description,
    evidenceNote,
  }) => {
    const disputeId = `disp-${Date.now()}`;
    const todayDate = new Date().toISOString().slice(0, 10);

    const newDispute: DisputeCase = {
      id: disputeId,
      bookingId,
      raisedByUserId,
      raisedByName,
      reason,
      description,
      evidenceNote,
      status: 'OPEN',
      createdAt: todayDate,
    };

    setState((prev) => ({
      ...prev,
      disputes: [newDispute, ...prev.disputes],
      bookings: prev.bookings.map((b) =>
        b.id === bookingId
          ? { ...b, state: 'DISPUTED', disputeId, updatedAt: todayDate }
          : b
      ),
    }));

    notify(
      'Dispute Escalated to Admin Desk',
      'Escrow remains frozen until HIREME arbitration completes.',
      'warning'
    );
  };

  const resolveDispute: MarketplaceContextValue['resolveDispute'] = (
    disputeId,
    outcome,
    resolutionNote
  ) => {
    const dispute = state.disputes.find((d) => d.id === disputeId);
    if (!dispute) return;

    const todayDate = new Date().toISOString().slice(0, 10);
    const ledgerTargetStatus =
      outcome === 'RESOLVED_REFUND_CUSTOMER' ? 'REFUNDED' : 'RELEASED';

    setState((prev) => ({
      ...prev,
      disputes: prev.disputes.map((d) =>
        d.id === disputeId
          ? { ...d, status: outcome, resolutionNote, resolvedAt: todayDate }
          : d
      ),
      bookings: prev.bookings.map((b) =>
        b.id === dispute.bookingId
          ? { ...b, state: 'RESOLVED', updatedAt: todayDate }
          : b
      ),
      ledger: prev.ledger.map((l) =>
        l.bookingId === dispute.bookingId
          ? { ...l, status: ledgerTargetStatus, settledAt: todayDate }
          : l
      ),
    }));

    notify(
      'Dispute Resolved',
      outcome === 'RESOLVED_REFUND_CUSTOMER'
        ? 'Simulated escrow refunded to customer.'
        : 'Simulated escrow released to worker.'
    );
  };

  const releaseAdminPayout = (ledgerId: string) => {
    const todayDate = new Date().toISOString().slice(0, 10);
    const entry = state.ledger.find((l) => l.id === ledgerId);
    if (!entry) return;

    setState((prev) => ({
      ...prev,
      ledger: prev.ledger.map((l) =>
        l.id === ledgerId
          ? { ...l, status: 'RELEASED', settledAt: todayDate }
          : l
      ),
      bookings: prev.bookings.map((b) =>
        b.id === entry.bookingId && b.state !== 'COMPLETED_PAID'
          ? { ...b, state: 'COMPLETED_PAID', updatedAt: todayDate }
          : b
      ),
    }));
    notify(
      'Settlement Released by Admin',
      `${entry.invoiceNumber} settled to ${entry.workerName}.`
    );
  };

  const reviewKYC = (kycId: string, status: 'APPROVED' | 'REJECTED') => {
    const record = state.kycQueue.find((k) => k.id === kycId);
    if (!record) return;
    const todayDate = new Date().toISOString().slice(0, 10);

    setState((prev) => ({
      ...prev,
      kycQueue: prev.kycQueue.map((k) =>
        k.id === kycId ? { ...k, status, reviewedAt: todayDate } : k
      ),
      users: prev.users.map((u) => {
        if (u.id !== record.userId || !u.workerProfile) return u;
        return {
          ...u,
          workerProfile: {
            ...u.workerProfile,
            verificationTier:
              status === 'APPROVED' ? 'CREDENTIALS_CHECKED' : 'BASIC_IDENTITY',
          },
        };
      }),
    }));

    notify(
      `KYC ${status}`,
      `${record.userName}'s verification status updated.`
    );
  };

  const toggleUserSuspended = (userId: string) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === userId ? { ...u, suspended: !u.suspended } : u
      ),
    }));
    notify('User Status Updated', 'Directory access state toggled.');
  };

  const addCategory = (cat: CategoryDefinition) => {
    setState((prev) => ({ ...prev, categories: [...prev.categories, cat] }));
    notify('Category Added', `"${cat.name}" added to dynamic taxonomy.`);
  };

  const toggleCategoryActive = (categoryId: string) => {
    setState((prev) => ({
      ...prev,
      categories: prev.categories.map((c) =>
        c.id === categoryId ? { ...c, active: !c.active } : c
      ),
    }));
  };

  const updateConfig = (patch: Partial<PlatformConfig>) => {
    setState((prev) => ({ ...prev, config: { ...prev.config, ...patch } }));
    notify('Platform Configuration Updated', 'Commission & zone flags saved.');
  };

  const addCustomerAddress = (
    customerId: string,
    address: Omit<CustomerAddress, 'id'>
  ) => {
    const newAddr: CustomerAddress = { ...address, id: `addr-${Date.now()}` };
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === customerId
          ? {
              ...u,
              savedAddresses: [newAddr, ...(u.savedAddresses ?? [])],
            }
          : u
      ),
    }));
    notify('Address Added', 'Saved to your privacy-guarded address book.');
  };

  const removeCustomerAddress = (customerId: string, addressId: string) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === customerId
          ? {
              ...u,
              savedAddresses: (u.savedAddresses ?? []).filter(
                (a) => a.id !== addressId
              ),
            }
          : u
      ),
    }));
    notify('Address Removed', 'Address book updated.', 'info');
  };

  const updateCustomerSettings: MarketplaceContextValue['updateCustomerSettings'] =
    (customerId, patch) => {
      setState((prev) => ({
        ...prev,
        users: prev.users.map((u) =>
          u.id === customerId ? { ...u, ...patch } : u
        ),
      }));
      notify('Customer Settings Saved', 'Payment & notification preferences updated.');
    };

  const sendInquiryMessage: MarketplaceContextValue['sendInquiryMessage'] = ({
    workerId,
    senderId,
    senderName,
    senderRole,
    text,
  }) => {
    const cleanText = text.trim();
    if (!cleanText) return;

    const msg: InquiryMessage = {
      id: `inq-${Date.now()}`,
      workerId,
      senderId,
      senderName,
      senderRole,
      text: cleanText,
      createdAt: new Date().toISOString(),
    };

    setState((prev) => ({
      ...prev,
      inquiries: [...prev.inquiries, msg],
    }));

    notify(
      'Message Delivered',
      'Privacy Guard active: personal phone numbers stay hidden until booking escrow.'
    );
  };

  const registerWorkerOnboarding: MarketplaceContextValue['registerWorkerOnboarding'] =
    ({ name, city, headline, skills, hourlyRateInr, workMode }) => {
      const slugBase = name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      const newWorker: User = {
        id: `user-${Date.now()}`,
        personaId: 'worker-priya',
        name,
        email: `${slugBase}@hireme-demo.in`,
        phoneMasked: '+91 98*** **000',
        role: 'WORKER',
        activeMode: 'EARN',
        avatarUrl: '',
        city,
        suspended: false,
        createdAt: new Date().toISOString().slice(0, 10),
        workerProfile: {
          slug: `${slugBase}-${city.toLowerCase()}`,
          headline,
          bio: `Newly onboarded HIREME professional in ${city} ready for ${workMode.toLowerCase()} opportunities.`,
          city,
          languages: ['English', 'Hindi'],
          education: 'Verified Self-Declared Skill Profile',
          skills,
          hourlyRateInr,
          dayRateInr: hourlyRateInr * 6,
          responseTimeLabel: 'Replies in ~20 mins',
          verificationTier: 'BASIC_IDENTITY',
          rating: 5.0,
          reviewCount: 0,
          completedJobs: 0,
          charterEmergencyContact: 'Trusted Contact (+91 98*** **111)',
          notificationPrefs: {
            instantTaskAlerts: true,
            bookingReminders: true,
            payoutNotifications: true,
            charterSafetyCheckIn: true,
          },
          availability: {
            isOnline: true,
            mode: workMode,
            serviceRadiusKm: 15,
            weeklyBlocks: [
              { day: 'Mon', morning: true, afternoon: true, evening: false },
              { day: 'Tue', morning: true, afternoon: true, evening: false },
              { day: 'Wed', morning: true, afternoon: true, evening: false },
              { day: 'Thu', morning: true, afternoon: true, evening: false },
              { day: 'Fri', morning: true, afternoon: true, evening: false },
              { day: 'Sat', morning: true, afternoon: false, evening: false },
              { day: 'Sun', morning: false, afternoon: false, evening: false },
            ],
            unavailableDates: [],
            updatedAt: new Date().toISOString(),
          },
          portfolio: [],
        },
      };

      const newKyc: KYCRecord = {
        id: `kyc-${Date.now()}`,
        userId: newWorker.id,
        userName: newWorker.name,
        documentType: 'Aadhaar (Masked)',
        maskedNumber: 'XXXX-XXXX-7821',
        status: 'PENDING',
        submittedAt: new Date().toISOString().slice(0, 10),
        notes: 'Submitted via Become a Worker progressive onboarding.',
      };

      setState((prev) => ({
        ...prev,
        users: [newWorker, ...prev.users],
        kycQueue: [newKyc, ...prev.kycQueue],
      }));

      notify(
        'Welcome to HIREME!',
        `${newWorker.name} is now listed in Find Professionals & queued for KYC.`
      );
      return newWorker;
    };

  const resetDemoData = () => {
    clearStorage();
    setState(INITIAL_STATE);
    notify(
      'Demo Dataset Restored',
      'All simulated records reset to initial state.',
      'info'
    );
  };

  return (
    <MarketplaceContext.Provider
      value={{
        ...state,
        toggleWorkerOnline,
        updateWorkerProfile,
        updateWorkerNotificationPrefs,
        updateServiceRadius,
        toggleWorkerSlotBlock,
        toggleWorkerBlockedDate,
        setWorkerWorkMode,
        addPortfolioItem,
        deletePortfolioItem,
        createService,
        updateService,
        toggleServiceActive,
        moderateService,
        postTask,
        moderateTask,
        submitQuotation,
        shortlistApplication,
        acceptQuotationAndCreateBooking,
        createDirectServiceBooking,
        fundBookingEscrow,
        startBookingWork,
        recordSafetyCheckIn,
        submitBookingDeliverable,
        approveAndReleasePayment,
        raiseDispute,
        resolveDispute,
        releaseAdminPayout,
        reviewKYC,
        toggleUserSuspended,
        addCategory,
        toggleCategoryActive,
        updateConfig,
        addCustomerAddress,
        removeCustomerAddress,
        updateCustomerSettings,
        sendInquiryMessage,
        registerWorkerOnboarding,
        resetDemoData,
      }}
    >
      {children}
    </MarketplaceContext.Provider>
  );
};

export function useMarketplace(): MarketplaceContextValue {
  const ctx = useContext(MarketplaceContext);
  if (!ctx) {
    throw new Error('useMarketplace must be used inside a MarketplaceProvider');
  }
  return ctx;
}
