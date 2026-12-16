import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  CalendarCheck,
  CheckCircle2,
  Clock,
  CreditCard,
  FileText,
  PlusCircle,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { Booking, MarketplaceTask } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useMarketplace } from '../../context/MarketplaceContext';
import { formatINR } from '../../utils/currency';
import { formatShortDate } from '../../utils/date';
import {
  Badge,
  formatBookingStateLabel,
  getBookingStateBadgeVariant,
} from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { EscrowPaymentModal } from '../../components/booking/EscrowPaymentModal';
import { MilestoneSignOff } from '../../components/booking/MilestoneSignOff';
import { DisputeModal } from '../../components/dispute/DisputeModal';

interface CustomerDashboardPageProps {
  onNavigate: (path: string) => void;
}

export const CustomerDashboardPage: React.FC<CustomerDashboardPageProps> = ({
  onNavigate,
}) => {
  const { currentUser, switchPersona } = useAuth();
  const { tasks, applications, bookings } = useMarketplace();

  // Active customer identity (defaults to Rahul Sen if not logged in as customer)
  const customerId = useMemo(() => {
    if (currentUser?.role === 'CUSTOMER' || currentUser?.role === 'BUSINESS') {
      return currentUser.id;
    }
    return 'user-rahul';
  }, [currentUser]);

  // Customer's tasks
  const myTasks = useMemo(
    () => tasks.filter((t) => t.customerId === customerId),
    [tasks, customerId]
  );

  // Customer's bookings
  const myBookings = useMemo(
    () => bookings.filter((b) => b.customerId === customerId),
    [bookings, customerId]
  );

  // Applications received for customer's tasks
  const myTaskIds = useMemo(() => new Set(myTasks.map((t) => t.id)), [myTasks]);
  const receivedApplications = useMemo(
    () => applications.filter((a) => myTaskIds.has(a.taskId)),
    [applications, myTaskIds]
  );

  // Action states for modals
  const [escrowModalBooking, setEscrowModalBooking] = useState<Booking | null>(
    null
  );
  const [milestoneSignOffBooking, setMilestoneSignOffBooking] =
    useState<Booking | null>(null);
  const [disputeBooking, setDisputeBooking] = useState<Booking | null>(null);

  // Urgent action items: Deliverables waiting for customer sign-off
  const pendingApprovals = useMemo(
    () => myBookings.filter((b) => b.state === 'SUBMITTED_FOR_APPROVAL'),
    [myBookings]
  );

  // Bookings needing escrow funding
  const pendingFunding = useMemo(
    () => myBookings.filter((b) => b.state === 'ACCEPTED'),
    [myBookings]
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#242521]">
              Hiring Command Center
            </h1>
            <Badge variant="brand">Escrow Protection Active</Badge>
          </div>
          <p className="text-xs sm:text-sm text-[#5A5C56] mt-0.5">
            Manage your open tasks, review worker quotation proposals, and inspect deliverables before releasing funds.
          </p>
        </div>

        <Button
          leftIcon={<PlusCircle className="h-4 w-4" />}
          onClick={() => onNavigate('/customer/post-task')}
        >
          Post a Task
        </Button>
      </div>

      {/* Persona Notice if visitor is not Rahul Sen */}
      {currentUser?.id !== 'user-rahul' && currentUser?.id !== 'user-techcorp' && (
        <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-amber-900">
          <span>
            You are viewing the simulated Customer Portal. For the full end-to-end MSME retailer flow, switch to Rahul Sen.
          </span>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => switchPersona('customer-rahul')}
          >
            Switch to Rahul Sen
          </Button>
        </div>
      )}

      {/* Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <div className="flex items-center justify-between text-[#5A5C56]">
            <span className="text-xs font-bold uppercase tracking-wider">
              Open Tasks
            </span>
            <Briefcase className="h-4 w-4 text-[#38765A]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#242521]">
            {myTasks.length}
          </p>
          <p className="mt-0.5 text-[11px] text-[#38765A] font-semibold">
            {receivedApplications.length} quotation proposals received
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between text-[#5A5C56]">
            <span className="text-xs font-bold uppercase tracking-wider">
              Active Bookings
            </span>
            <CalendarCheck className="h-4 w-4 text-[#38765A]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#242521]">
            {myBookings.filter((b) => b.state !== 'COMPLETED_PAID').length}
          </p>
          <p className="mt-0.5 text-[11px] text-[#5A5C56]">
            In progress or pending review
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between text-[#5A5C56]">
            <span className="text-xs font-bold uppercase tracking-wider">
              Needs Your Review
            </span>
            <Clock className="h-4 w-4 text-[#F59E0B]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#F59E0B]">
            {pendingApprovals.length}
          </p>
          <p className="mt-0.5 text-[11px] text-[#5A5C56]">
            Milestones waiting for release
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between text-[#5A5C56]">
            <span className="text-xs font-bold uppercase tracking-wider">
              Completed Engagements
            </span>
            <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#10B981]">
            {myBookings.filter((b) => b.state === 'COMPLETED_PAID').length}
          </p>
          <p className="mt-0.5 text-[11px] text-[#5A5C56]">
            Paid &amp; reviewed
          </p>
        </Card>
      </div>

      {/* Urgent Action Card: Deliverables Pending Customer Sign-off */}
      {pendingApprovals.length > 0 && (
        <Card surface="tint" className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#244E3B]">
            <AlertCircle className="h-4 w-4 text-[#38765A]" />
            Action Required: Deliverable Uploaded for Approval
          </div>

          <div className="space-y-2">
            {pendingApprovals.map((b) => (
              <div
                key={b.id}
                className="rounded-xl border border-[#38765A]/20 bg-white p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold text-[#242521]">
                      {b.title}
                    </span>
                    <Badge variant="warning">Submitted for Approval</Badge>
                  </div>
                  <p className="text-xs text-[#5A5C56] mt-0.5">
                    Worker: <strong>{b.workerName}</strong> · File:{' '}
                    {b.deliverable?.fileName || 'deliverable.xlsx'}
                  </p>
                  <p className="text-xs text-[#242521] mt-1 italic">
                    &ldquo;{b.deliverable?.note}&rdquo;
                  </p>
                </div>

                <Button
                  size="sm"
                  onClick={() => setMilestoneSignOffBooking(b)}
                >
                  Inspect &amp; Release Escrow
                </Button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Urgent Action Card: Accepted Bookings Pending Escrow Funding */}
      {pendingFunding.length > 0 && (
        <Card className="space-y-3 border-amber-200 bg-amber-50/50">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-900">
            <CreditCard className="h-4 w-4 text-[#F59E0B]" />
            Action Required: Fund Escrow to Confirm Bookings
          </div>

          <div className="space-y-2">
            {pendingFunding.map((b) => (
              <div
                key={b.id}
                className="rounded-xl border border-amber-200 bg-white p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div>
                  <span className="text-sm font-bold text-[#242521]">
                    {b.title}
                  </span>
                  <p className="text-xs text-[#5A5C56]">
                    Worker: <strong>{b.workerName}</strong> · Total Escrow: {formatINR(b.amountInr)}
                  </p>
                </div>
                <Button
                  size="sm"
                  onClick={() => setEscrowModalBooking(b)}
                >
                  Deposit {formatINR(b.amountInr)} into Escrow
                </Button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Posted Tasks & Applicant Proposals Overview */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#242521]">
            My Posted Tasks &amp; Quotations ({myTasks.length})
          </h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onNavigate('/customer/tasks')}
          >
            Manage All Tasks →
          </Button>
        </div>

        {myTasks.length === 0 ? (
          <Card surface="sand" className="text-center py-8 text-xs text-[#5A5C56]">
            You have not posted any requirements yet. Use the 5-step wizard to post your first task.
          </Card>
        ) : (
          <div className="space-y-3">
            {myTasks.map((t) => {
              const quotes = applications.filter((a) => a.taskId === t.id);
              return (
                <Card key={t.id} className="space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant="brand">{t.categoryName}</Badge>
                        <Badge variant="neutral">{t.status}</Badge>
                      </div>
                      <h3 className="text-base font-bold text-[#242521] mt-1">
                        {t.title}
                      </h3>
                      <p className="text-xs text-[#5A5C56] mt-0.5">
                        {t.workMode} ({t.city}) · Scheduled: {formatShortDate(t.scheduledDate)}
                      </p>
                    </div>

                    <div className="text-left sm:text-right shrink-0">
                      <p className="text-xs font-semibold text-[#5A5C56]">
                        Budget
                      </p>
                      <p className="text-base font-extrabold text-[#242521]">
                        {formatINR(t.budgetInr)}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#E2DED4] flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#38765A]">
                      {quotes.length} quotation proposal{quotes.length === 1 ? '' : 's'} received
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => onNavigate('/customer/tasks')}
                    >
                      Compare Quotations →
                    </Button>
                  </div>
                </Card>
              );
            })}
          </div>
        )}
      </section>

      {/* Escrow Milestone Protection Charter */}
      <Card surface="tint" className="flex items-center gap-3 text-xs text-[#244E3B]">
        <ShieldCheck className="h-5 w-5 text-[#38765A] shrink-0" />
        <div>
          <strong>HIREME 100% Milestone Escrow Guarantee:</strong> Your payments
          remain securely held in mock escrow. The worker cannot withdraw funds until
          you inspect and approve the completed deliverables.
        </div>
      </Card>

      {/* Modals */}
      <EscrowPaymentModal
        booking={escrowModalBooking}
        isOpen={Boolean(escrowModalBooking)}
        onClose={() => setEscrowModalBooking(null)}
      />

      <MilestoneSignOff
        booking={milestoneSignOffBooking}
        isOpen={Boolean(milestoneSignOffBooking)}
        onClose={() => setMilestoneSignOffBooking(null)}
        onRaiseDispute={(b) => setDisputeBooking(b)}
      />

      <DisputeModal
        booking={disputeBooking}
        isOpen={Boolean(disputeBooking)}
        onClose={() => setDisputeBooking(null)}
      />
    </div>
  );
};
