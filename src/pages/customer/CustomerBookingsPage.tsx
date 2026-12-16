import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  CreditCard,
  FileCheck2,
  FileText,
  Lock,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { Booking, BookingState, LedgerEntry } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useMarketplace } from '../../context/MarketplaceContext';
import { calculateUnitEconomics, formatINR } from '../../utils/currency';
import { formatShortDate, formatSlotLabel } from '../../utils/date';
import {
  Badge,
  formatBookingStateLabel,
  getBookingStateBadgeVariant,
} from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Tabs } from '../../components/common/Tabs';
import { Modal } from '../../components/common/Modal';
import { EscrowPaymentModal } from '../../components/booking/EscrowPaymentModal';
import { MilestoneSignOff } from '../../components/booking/MilestoneSignOff';
import { DisputeModal } from '../../components/dispute/DisputeModal';

interface CustomerBookingsPageProps {
  onNavigate: (path: string) => void;
}

type CustomerBookingTab = 'ALL' | 'PENDING_ESCROW' | 'IN_PROGRESS' | 'NEEDS_REVIEW' | 'COMPLETED';

export const CustomerBookingsPage: React.FC<CustomerBookingsPageProps> = ({
  onNavigate,
}) => {
  const { currentUser } = useAuth();
  const { bookings, ledger, config } = useMarketplace();

  // Active customer identifier
  const customerId = useMemo(() => {
    if (currentUser?.role === 'CUSTOMER' || currentUser?.role === 'BUSINESS') {
      return currentUser.id;
    }
    return 'user-rahul';
  }, [currentUser]);

  const [activeTab, setActiveTab] = useState<CustomerBookingTab>('ALL');

  // Modal inspection triggers
  const [escrowModalBooking, setEscrowModalBooking] = useState<Booking | null>(
    null
  );
  const [milestoneSignOffBooking, setMilestoneSignOffBooking] =
    useState<Booking | null>(null);
  const [disputeBooking, setDisputeBooking] = useState<Booking | null>(null);
  const [invoiceModalEntry, setInvoiceModalEntry] = useState<LedgerEntry | null>(
    null
  );

  // All bookings for this client
  const myBookings = useMemo(
    () => bookings.filter((b) => b.customerId === customerId),
    [bookings, customerId]
  );

  const pendingEscrowCount = myBookings.filter(
    (b) => b.state === 'ACCEPTED'
  ).length;

  const inProgressCount = myBookings.filter(
    (b) => b.state === 'ESCROW_FUNDED' || b.state === 'IN_PROGRESS'
  ).length;

  const needsReviewCount = myBookings.filter(
    (b) => b.state === 'SUBMITTED_FOR_APPROVAL'
  ).length;

  const completedCount = myBookings.filter(
    (b) => b.state === 'COMPLETED_PAID' || b.state === 'RESOLVED'
  ).length;

  const filteredBookings = useMemo(() => {
    return myBookings.filter((b) => {
      if (activeTab === 'PENDING_ESCROW') return b.state === 'ACCEPTED';
      if (activeTab === 'IN_PROGRESS') {
        return b.state === 'ESCROW_FUNDED' || b.state === 'IN_PROGRESS';
      }
      if (activeTab === 'NEEDS_REVIEW') return b.state === 'SUBMITTED_FOR_APPROVAL';
      if (activeTab === 'COMPLETED') {
        return b.state === 'COMPLETED_PAID' || b.state === 'RESOLVED';
      }
      return true;
    });
  }, [myBookings, activeTab]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#242521]">
            My Bookings &amp; Invoices
          </h1>
          <p className="text-xs sm:text-sm text-[#5A5C56] mt-0.5">
            Module 09: Complete lifecycle manager from escrow deposit to deliverable sign-off and invoices.
          </p>
        </div>

        <Tabs<CustomerBookingTab>
          activeTab={activeTab}
          onChange={setActiveTab}
          tabs={[
            { id: 'ALL', label: 'All', count: myBookings.length },
            { id: 'PENDING_ESCROW', label: 'Fund Escrow', count: pendingEscrowCount },
            { id: 'IN_PROGRESS', label: 'In Progress', count: inProgressCount },
            { id: 'NEEDS_REVIEW', label: 'Needs Review', count: needsReviewCount },
            { id: 'COMPLETED', label: 'Completed', count: completedCount },
          ]}
        />
      </div>

      {/* Bookings List */}
      {filteredBookings.length === 0 ? (
        <Card surface="sand" className="text-center py-12 space-y-3">
          <CalendarCheck className="h-8 w-8 text-[#5A5C56] mx-auto" />
          <h2 className="text-base font-bold text-[#242521]">
            No bookings found in this view.
          </h2>
          <p className="text-xs text-[#5A5C56] max-w-sm mx-auto">
            Book packaged services directly from the directory or accept quotations on your open tasks.
          </p>
          <Button size="sm" onClick={() => onNavigate('/services')}>
            Explore Services Directory
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((b) => {
            const econ = calculateUnitEconomics(b.amountInr, config.commissionRate);
            const ledgerEntry = ledger.find((l) => l.bookingId === b.id);

            return (
              <Card key={b.id} className="space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={getBookingStateBadgeVariant(b.state)}>
                        {formatBookingStateLabel(b.state)}
                      </Badge>
                      <Badge variant="neutral">#{b.id.toUpperCase()}</Badge>
                      <span className="text-xs text-[#5A5C56]">
                        Professional: <strong>{b.workerName}</strong>
                      </span>
                    </div>

                    <h2 className="text-lg font-bold text-[#242521]">
                      {b.title}
                    </h2>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5A5C56]">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-[#38765A]" />
                        {formatShortDate(b.scheduledDate)} ·{' '}
                        {formatSlotLabel(b.slotBlock)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#38765A]" />
                        {b.workMode} ({b.city})
                      </span>
                      <span>
                        Area: <strong>{b.scopeSnapshot.areaLabel}</strong>
                      </span>
                    </div>

                    {/* Scope Snapshot */}
                    <div className="rounded-xl border border-[#E2DED4] bg-[#FAF9F6] p-3 space-y-1.5 text-xs">
                      <p className="font-bold text-[#242521] flex items-center gap-1.5">
                        <Lock className="h-3.5 w-3.5 text-[#38765A]" />
                        Agreed Scope Snapshot (Locked)
                      </p>
                      <ul className="space-y-1 text-[#5A5C56]">
                        {b.scopeSnapshot.deliverables.map((item) => (
                          <li key={item} className="flex items-center gap-1.5">
                            <CheckCircle2 className="h-3.5 w-3.5 text-[#38765A] shrink-0" />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Deliverable Preview */}
                    {b.deliverable && (
                      <div className="rounded-xl border border-[#38765A]/25 bg-[#EBF3EF] p-3.5 space-y-1.5 text-xs">
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-[#244E3B] flex items-center gap-1.5">
                            <FileCheck2 className="h-4 w-4 text-[#38765A]" />
                            Deliverable Submitted by {b.workerName}
                          </span>
                          <span className="text-[11px] text-[#5A5C56]">
                            {formatShortDate(b.deliverable.submittedAt)}
                          </span>
                        </div>
                        <p className="font-semibold text-[#242521]">
                          File Proof: {b.deliverable.fileName}
                        </p>
                        <p className="text-[#242521] leading-relaxed">
                          {b.deliverable.note}
                        </p>
                      </div>
                    )}
                  </div>

                  {/* Financial Settlement & Controls */}
                  <div className="lg:w-64 shrink-0 flex flex-col justify-between gap-3 border-t lg:border-t-0 lg:border-l border-[#E2DED4] pt-3 lg:pt-0 lg:pl-5">
                    <div>
                      <p className="text-[11px] font-semibold uppercase text-[#5A5C56]">
                        Total Escrow Amount
                      </p>
                      <p className="text-2xl font-extrabold text-[#242521]">
                        {formatINR(econ.grossAmount)}
                      </p>
                      <p className="text-[11px] text-[#5A5C56] mt-0.5">
                        Worker receives net {formatINR(econ.workerNet)} upon your approval
                      </p>
                    </div>

                    <div className="space-y-2">
                      {b.state === 'ACCEPTED' && (
                        <Button
                          fullWidth
                          size="sm"
                          leftIcon={<CreditCard className="h-4 w-4" />}
                          onClick={() => setEscrowModalBooking(b)}
                        >
                          Deposit {formatINR(econ.grossAmount)} into Escrow
                        </Button>
                      )}

                      {b.state === 'ESCROW_FUNDED' && (
                        <div className="rounded-xl bg-blue-50 border border-blue-200 p-2.5 text-[11px] text-blue-900">
                          Funds held safely in escrow. Waiting for worker to start work.
                        </div>
                      )}

                      {b.state === 'IN_PROGRESS' && (
                        <div className="rounded-xl bg-blue-50 border border-blue-200 p-2.5 text-[11px] text-blue-900">
                          Worker is actively working on agreed deliverables.
                        </div>
                      )}

                      {b.state === 'SUBMITTED_FOR_APPROVAL' && (
                        <Button
                          fullWidth
                          size="sm"
                          onClick={() => setMilestoneSignOffBooking(b)}
                        >
                          Inspect &amp; Release Escrow
                        </Button>
                      )}

                      {b.state === 'COMPLETED_PAID' && (
                        <div className="space-y-1.5">
                          <Badge
                            variant="success"
                            icon={<CheckCircle2 className="h-3.5 w-3.5" />}
                          >
                            Completed &amp; Escrow Released
                          </Badge>
                          {ledgerEntry && (
                            <button
                              type="button"
                              onClick={() => setInvoiceModalEntry(ledgerEntry)}
                              className="text-xs font-semibold text-[#38765A] hover:underline flex items-center gap-1"
                            >
                              <FileText className="h-3.5 w-3.5" />
                              <span>View Settlement Invoice</span>
                            </button>
                          )}
                        </div>
                      )}

                      {b.state === 'DISPUTED' && (
                        <Badge
                          variant="error"
                          icon={<ShieldAlert className="h-3.5 w-3.5" />}
                        >
                          Under Admin Arbitration
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Escrow Payment Modal */}
      <EscrowPaymentModal
        booking={escrowModalBooking}
        isOpen={Boolean(escrowModalBooking)}
        onClose={() => setEscrowModalBooking(null)}
      />

      {/* Milestone Sign-off Modal */}
      <MilestoneSignOff
        booking={milestoneSignOffBooking}
        isOpen={Boolean(milestoneSignOffBooking)}
        onClose={() => setMilestoneSignOffBooking(null)}
        onRaiseDispute={(b) => setDisputeBooking(b)}
      />

      {/* Dispute Modal */}
      <DisputeModal
        booking={disputeBooking}
        isOpen={Boolean(disputeBooking)}
        onClose={() => setDisputeBooking(null)}
      />

      {/* PDF/Printable Invoice Modal */}
      <Modal
        isOpen={Boolean(invoiceModalEntry)}
        onClose={() => setInvoiceModalEntry(null)}
        title="Official HIREME Invoice"
        subtitle={invoiceModalEntry?.invoiceNumber}
        maxWidth="md"
      >
        {invoiceModalEntry && (
          <div className="space-y-4">
            <div className="rounded-xl border border-[#E2DED4] bg-[#FAF9F6] p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between border-b border-[#E2DED4] pb-2 font-bold text-[#242521]">
                <span>HIREME India Marketplace Pvt. Ltd.</span>
                <span className="font-mono">{invoiceModalEntry.invoiceNumber}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[#5A5C56]">
                <div>
                  <p className="font-bold text-[#242521]">Billed To:</p>
                  <p>{invoiceModalEntry.customerName}</p>
                </div>
                <div>
                  <p className="font-bold text-[#242521]">Worker / Specialist:</p>
                  <p>{invoiceModalEntry.workerName}</p>
                </div>
              </div>
              <p className="text-[#5A5C56] pt-1">
                Engagement: <strong>{invoiceModalEntry.bookingTitle}</strong>
              </p>
            </div>

            <div className="rounded-xl border border-[#E2DED4] bg-white p-4 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[#5A5C56]">Total Paid by Client (Escrow)</span>
                <span className="font-bold text-[#242521]">
                  {formatINR(invoiceModalEntry.grossAmountInr)}
                </span>
              </div>
              <div className="flex justify-between text-[#5A5C56]">
                <span>HIREME Platform Fee ({Math.round(invoiceModalEntry.commissionRate * 100)}%)</span>
                <span>{formatINR(invoiceModalEntry.platformFeeInr)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E2DED4] text-sm font-extrabold text-[#38765A]">
                <span>Settled to Worker</span>
                <span>{formatINR(invoiceModalEntry.workerNetInr)}</span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#E2DED4]">
              <Button
                variant="outline"
                size="sm"
                leftIcon={<FileText className="h-3.5 w-3.5" />}
                onClick={() => window.print()}
              >
                Print / Save PDF
              </Button>
              <Button size="sm" onClick={() => setInvoiceModalEntry(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
