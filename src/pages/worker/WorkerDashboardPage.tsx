import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Clock,
  IndianRupee,
  Package,
  ShieldCheck,
  Star,
  UploadCloud,
} from 'lucide-react';
import { Booking, MarketplaceTask } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useMarketplace } from '../../context/MarketplaceContext';
import { formatINR } from '../../utils/currency';
import { formatShortDate, formatSlotLabel } from '../../utils/date';
import {
  Badge,
  formatBookingStateLabel,
  getBookingStateBadgeVariant,
} from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Modal } from '../../components/common/Modal';
import { QuotationDrawer } from '../../components/booking/QuotationDrawer';

interface WorkerDashboardPageProps {
  onNavigate: (path: string) => void;
}

export const WorkerDashboardPage: React.FC<WorkerDashboardPageProps> = ({
  onNavigate,
}) => {
  const { currentUser } = useAuth();
  const {
    users,
    bookings,
    ledger,
    tasks,
    services,
    toggleWorkerOnline,
    startBookingWork,
    recordSafetyCheckIn,
    submitBookingDeliverable,
  } = useMarketplace();

  // Resolve active worker record (defaults to Priya Sharma demo record if guest/unswitched)
  const worker = useMemo(() => {
    if (currentUser?.workerProfile) return currentUser;
    return users.find((u) => u.id === 'user-priya') ?? users[0];
  }, [currentUser, users]);

  const profile = worker?.workerProfile;

  // Active bookings for this worker
  const workerBookings = useMemo(
    () => (worker ? bookings.filter((b) => b.workerId === worker.id) : []),
    [bookings, worker]
  );

  // Active ledger entries
  const workerLedger = useMemo(
    () => (worker ? ledger.filter((l) => l.workerId === worker.id) : []),
    [ledger, worker]
  );

  // Financial aggregates
  const totalSettledEarnings = useMemo(
    () =>
      workerLedger
        .filter((l) => l.status === 'RELEASED')
        .reduce((sum, item) => sum + item.workerNetInr, 0),
    [workerLedger]
  );

  const pendingEscrowAmount = useMemo(
    () =>
      workerLedger
        .filter((l) => l.status === 'HELD_IN_ESCROW')
        .reduce((sum, item) => sum + item.workerNetInr, 0),
    [workerLedger]
  );

  // Matching algorithmic feed of tasks matching worker's city/remote & skill tags
  const matchingTasks = useMemo(() => {
    if (!profile) return [];
    return tasks
      .filter((t) => t.status === 'OPEN' || t.status === 'IN_SELECTION')
      .filter((t) =>
        t.workMode === 'REMOTE'
          ? profile.availability.mode !== 'ONSITE'
          : t.city === worker.city
      )
      .slice(0, 3);
  }, [tasks, profile, worker]);

  // Modal deliverable upload state
  const [activeDeliverableBooking, setActiveDeliverableBooking] =
    useState<Booking | null>(null);
  const [deliverableNote, setDeliverableNote] = useState('');
  const [deliverableFile, setDeliverableFile] = useState('');

  // Quotation drawer state
  const [quotingTask, setQuotingTask] = useState<MarketplaceTask | null>(null);

  if (!worker || !profile) {
    return (
      <Card surface="sand" className="text-center py-12">
        <p className="text-base font-bold text-[#242521]">
          No worker profile active.
        </p>
        <Button className="mt-3" onClick={() => onNavigate('/onboarding/worker')}>
          Start Worker Onboarding
        </Button>
      </Card>
    );
  }

  const isOnline = profile.availability.isOnline;

  const handleSubmitDeliverable = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDeliverableBooking) return;
    submitBookingDeliverable(
      activeDeliverableBooking.id,
      deliverableNote.trim() || 'Milestone deliverable submitted.',
      deliverableFile.trim() || 'final-deliverable.xlsx'
    );
    setActiveDeliverableBooking(null);
    setDeliverableNote('');
    setDeliverableFile('');
  };

  return (
    <div className="space-y-6">
      {/* Welcome & Live Availability Command Header */}
      <div className="rounded-2xl border border-[#E2DED4] bg-white p-5 shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#242521]">
              Namaste, {worker.name}
            </h1>
            <Badge variant={isOnline ? 'success' : 'neutral'} dot>
              {isOnline ? 'Live in Directory' : 'Discoverability Paused'}
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-[#5A5C56] mt-0.5">
            {profile.headline} · {worker.city} ({profile.availability.mode})
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => toggleWorkerOnline(worker.id)}
            className={[
              'rounded-xl px-4 py-2 text-xs font-bold transition-all border',
              isOnline
                ? 'bg-[#EBF3EF] border-[#38765A] text-[#244E3B] hover:bg-[#d8ebe1]'
                : 'bg-[#F0EDE5] border-[#E2DED4] text-[#242521] hover:bg-[#E2DED4]',
            ].join(' ')}
          >
            {isOnline ? '● Instant Available: ON' : '○ Instant Available: OFF'}
          </button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onNavigate(`/p/${profile.slug}`)}
          >
            Public Showcase
          </Button>
        </div>
      </div>

      {/* Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <div className="flex items-center justify-between text-[#5A5C56]">
            <span className="text-xs font-bold uppercase tracking-wider">
              Settled Earnings
            </span>
            <IndianRupee className="h-4 w-4 text-[#38765A]" />
          </div>
          <p className="mt-2 text-xl sm:text-2xl font-extrabold text-[#242521]">
            {formatINR(totalSettledEarnings)}
          </p>
          <p className="mt-0.5 text-[11px] text-[#38765A] font-semibold">
            Net payout after 10% fee
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between text-[#5A5C56]">
            <span className="text-xs font-bold uppercase tracking-wider">
              Held in Escrow
            </span>
            <Clock className="h-4 w-4 text-[#F59E0B]" />
          </div>
          <p className="mt-2 text-xl sm:text-2xl font-extrabold text-[#242521]">
            {formatINR(pendingEscrowAmount)}
          </p>
          <p className="mt-0.5 text-[11px] text-[#5A5C56]">
            Awaiting sign-off
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between text-[#5A5C56]">
            <span className="text-xs font-bold uppercase tracking-wider">
              Reputation
            </span>
            <Star className="h-4 w-4 fill-[#F59E0B] text-[#F59E0B]" />
          </div>
          <p className="mt-2 text-xl sm:text-2xl font-extrabold text-[#242521]">
            {profile.rating.toFixed(2)}
          </p>
          <p className="mt-0.5 text-[11px] text-[#5A5C56]">
            From {profile.reviewCount} verified reviews
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between text-[#5A5C56]">
            <span className="text-xs font-bold uppercase tracking-wider">
              Published Services
            </span>
            <Package className="h-4 w-4 text-[#38765A]" />
          </div>
          <p className="mt-2 text-xl sm:text-2xl font-extrabold text-[#242521]">
            {services.filter((s) => s.workerId === worker.id).length}
          </p>
          <p className="mt-0.5 text-[11px] text-[#38765A] font-semibold">
            Ready for instant booking
          </p>
        </Card>
      </div>

      {/* Urgent Bookings Section */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base sm:text-lg font-bold text-[#242521] flex items-center gap-2">
            <CalendarCheck className="h-4 w-4 text-[#38765A]" />
            Active &amp; Committed Engagements ({workerBookings.length})
          </h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onNavigate('/worker/bookings')}
          >
            View All Bookings →
          </Button>
        </div>

        {workerBookings.length === 0 ? (
          <Card surface="sand" className="text-center py-6 text-xs text-[#5A5C56]">
            No active engagements. Make sure you are online or submit bids on
            open tasks below.
          </Card>
        ) : (
          <div className="space-y-3">
            {workerBookings.map((b) => (
              <Card
                key={b.id}
                className="flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={getBookingStateBadgeVariant(b.state)}>
                      {formatBookingStateLabel(b.state)}
                    </Badge>
                    <span className="text-xs font-semibold text-[#5A5C56]">
                      #{b.id.toUpperCase()} · Client: {b.customerName}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-[#242521]">
                    {b.title}
                  </h3>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5A5C56]">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-[#38765A]" />
                      {formatShortDate(b.scheduledDate)} ·{' '}
                      {formatSlotLabel(b.slotBlock).split(' ')[0]}
                    </span>
                    <span>
                      {b.workMode} ({b.city})
                    </span>
                    <span className="font-extrabold text-[#242521]">
                      Gross: {formatINR(b.amountInr)} (Net: ~
                      {formatINR(Math.round(b.amountInr * 0.9))})
                    </span>
                  </div>
                </div>

                {/* Workflow Actions */}
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {b.state === 'ESCROW_FUNDED' && (
                    <Button
                      size="sm"
                      onClick={() => startBookingWork(b.id)}
                    >
                      Start Work
                    </Button>
                  )}

                  {b.state === 'IN_PROGRESS' && (
                    <Button
                      size="sm"
                      leftIcon={<UploadCloud className="h-3.5 w-3.5" />}
                      onClick={() => setActiveDeliverableBooking(b)}
                    >
                      Submit Deliverable
                    </Button>
                  )}

                  {b.workMode === 'ONSITE' && !b.safetyCheckedInAt && (
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<ShieldCheck className="h-3.5 w-3.5 text-[#38765A]" />}
                      onClick={() => recordSafetyCheckIn(b.id)}
                    >
                      Charter Check-in
                    </Button>
                  )}

                  {b.state === 'SUBMITTED_FOR_APPROVAL' && (
                    <Badge variant="warning">
                      Awaiting Customer Escrow Sign-off
                    </Badge>
                  )}

                  {b.state === 'COMPLETED_PAID' && (
                    <Badge
                      variant="success"
                      icon={<CheckCircle2 className="h-3.5 w-3.5" />}
                    >
                      Settled to Ledger
                    </Badge>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Algorithmic Task Feed */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#242521] flex items-center gap-2">
              <Briefcase className="h-4 w-4 text-[#38765A]" />
              Matching Tasks For You
            </h2>
            <p className="text-xs text-[#5A5C56]">
              Algorithmic match based on your skills ({profile.skills.slice(0, 3).join(', ')})
              and {profile.city} zone.
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onNavigate('/worker/tasks')}
          >
            Task Feed →
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {matchingTasks.map((t) => (
            <Card
              key={t.id}
              hoverable
              onClick={() => setQuotingTask(t)}
              className="flex flex-col justify-between"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Badge variant={t.isBusinessShift ? 'warning' : 'brand'}>
                    {t.categoryName}
                  </Badge>
                  <span className="text-xs font-extrabold text-[#242521]">
                    {formatINR(t.budgetInr)}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-[#242521] line-clamp-1">
                  {t.title}
                </h3>
                <p className="text-xs text-[#5A5C56] line-clamp-2">
                  {t.description}
                </p>
              </div>

              <div className="mt-3 pt-2.5 border-t border-[#E2DED4] flex items-center justify-between text-xs">
                <span className="text-[#5A5C56]">
                  {t.workMode} · {t.city}
                </span>
                <span className="font-bold text-[#38765A] inline-flex items-center gap-1">
                  Quote ₹0 Fee <ArrowRight className="h-3 w-3" />
                </span>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Worker Protection Charter Summary Card */}
      <Card surface="tint" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-bold text-[#244E3B]">
            <ShieldCheck className="h-4 w-4 text-[#38765A]" />
            Active Charter Protections
          </div>
          <p className="text-xs text-[#244E3B] leading-relaxed">
            Emergency contact: <strong>{profile.charterEmergencyContact}</strong> ·
            Commission locked at 10% · Zero upfront bid fees.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onNavigate('/worker/profile')}
        >
          Manage Profile &amp; Preferences
        </Button>
      </Card>

      {/* Deliverable Submission Modal */}
      <Modal
        isOpen={Boolean(activeDeliverableBooking)}
        onClose={() => setActiveDeliverableBooking(null)}
        title="Submit Milestone Deliverable"
        subtitle={activeDeliverableBooking?.title}
        maxWidth="md"
      >
        <form onSubmit={handleSubmitDeliverable} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
              Deliverable Summary Note
            </label>
            <textarea
              rows={3}
              required
              value={deliverableNote}
              onChange={(e) => setDeliverableNote(e.target.value)}
              placeholder="Outline what has been completed, links, or verification steps..."
              className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm text-[#242521] focus:border-[#38765A] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
              File / Proof Attachment Reference
            </label>
            <input
              type="text"
              value={deliverableFile}
              onChange={(e) => setDeliverableFile(e.target.value)}
              placeholder="e.g. Sales_Clean_Final.xlsx or figma.com/file/..."
              className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm text-[#242521] focus:border-[#38765A] focus:outline-none"
            />
          </div>

          <div className="flex items-start gap-2 rounded-xl bg-[#FAF9F6] border border-[#E2DED4] p-3 text-xs text-[#5A5C56]">
            <AlertCircle className="h-4 w-4 text-[#38765A] shrink-0 mt-0.5" />
            <span>
              Submitting transitions this booking to <strong>Submitted for Approval</strong>.
              The client is alerted to inspect and release your 90% net escrow payout.
            </span>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[#E2DED4]">
            <Button
              type="button"
              variant="outline"
              onClick={() => setActiveDeliverableBooking(null)}
            >
              Cancel
            </Button>
            <Button type="submit">
              Submit Deliverable
            </Button>
          </div>
        </form>
      </Modal>

      {/* Quotation Drawer */}
      <QuotationDrawer
        task={quotingTask}
        isOpen={Boolean(quotingTask)}
        onClose={() => setQuotingTask(null)}
      />
    </div>
  );
};
