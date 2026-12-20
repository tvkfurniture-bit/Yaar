import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Lock,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  UploadCloud,
} from 'lucide-react';
import { Booking } from '../../types';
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
import { Modal } from '../../components/common/Modal';
import { Tabs } from '../../components/common/Tabs';
import { DisputeModal } from '../../components/dispute/DisputeModal';

interface WorkerBookingsPageProps {
  onNavigate: (path: string) => void;
}

type BookingFilterTab = 'ALL' | 'ACTIVE' | 'SUBMITTED' | 'COMPLETED';

export const WorkerBookingsPage: React.FC<WorkerBookingsPageProps> = ({
  onNavigate,
}) => {
  const { currentUser } = useAuth();
  const {
    users,
    bookings,
    config,
    startBookingWork,
    recordSafetyCheckIn,
    submitBookingDeliverable,
  } = useMarketplace();

  const worker = useMemo(() => {
    if (currentUser?.workerProfile) return currentUser;
    return users.find((u) => u.id === 'user-priya') ?? users[0];
  }, [currentUser, users]);

  const [activeTab, setActiveTab] = useState<BookingFilterTab>('ALL');
  const [activeDeliverableBooking, setActiveDeliverableBooking] =
    useState<Booking | null>(null);
  const [disputeBooking, setDisputeBooking] = useState<Booking | null>(null);
  const [deliverableNote, setDeliverableNote] = useState('');
  const [deliverableFile, setDeliverableFile] = useState('');

  const myBookings = useMemo(
    () => (worker ? bookings.filter((b) => b.workerId === worker.id) : []),
    [bookings, worker]
  );

  const filteredBookings = useMemo(() => {
    return myBookings.filter((b) => {
      if (activeTab === 'ACTIVE') {
        return (
          b.state === 'ACCEPTED' ||
          b.state === 'ESCROW_FUNDED' ||
          b.state === 'IN_PROGRESS'
        );
      }
      if (activeTab === 'SUBMITTED') {
        return b.state === 'SUBMITTED_FOR_APPROVAL';
      }
      if (activeTab === 'COMPLETED') {
        return b.state === 'COMPLETED_PAID' || b.state === 'RESOLVED';
      }
      return true;
    });
  }, [myBookings, activeTab]);

  const activeCount = myBookings.filter(
    (b) =>
      b.state === 'ACCEPTED' ||
      b.state === 'ESCROW_FUNDED' ||
      b.state === 'IN_PROGRESS'
  ).length;

  const submittedCount = myBookings.filter(
    (b) => b.state === 'SUBMITTED_FOR_APPROVAL'
  ).length;

  const completedCount = myBookings.filter(
    (b) => b.state === 'COMPLETED_PAID' || b.state === 'RESOLVED'
  ).length;

  if (!worker || !worker.workerProfile) {
    return (
      <Card surface="sand" className="text-center py-12">
        <p className="text-base font-bold text-[#242521]">
          No worker profile active.
        </p>
      </Card>
    );
  }

  const handleSubmitDeliverable = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDeliverableBooking) return;
    submitBookingDeliverable(
      activeDeliverableBooking.id,
      deliverableNote.trim() || 'Work deliverable uploaded.',
      deliverableFile.trim() || 'deliverable.xlsx'
    );
    setActiveDeliverableBooking(null);
    setDeliverableNote('');
    setDeliverableFile('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#242521]">
            My Engagements &amp; Bookings
          </h1>
          <p className="text-xs sm:text-sm text-[#5A5C56] mt-0.5">
            Manage active service jobs, upload deliverables, log Charter check-ins, or escalate disputes.
          </p>
        </div>

        <Tabs<BookingFilterTab>
          activeTab={activeTab}
          onChange={setActiveTab}
          tabs={[
            { id: 'ALL', label: 'All Jobs', count: myBookings.length },
            { id: 'ACTIVE', label: 'In Progress', count: activeCount },
            {
              id: 'SUBMITTED',
              label: 'Awaiting Approval',
              count: submittedCount,
            },
            {
              id: 'COMPLETED',
              label: 'Completed & Paid',
              count: completedCount,
            },
          ]}
        />
      </div>

      {filteredBookings.length === 0 ? (
        <Card surface="sand" className="text-center py-12 space-y-2">
          <CalendarCheck className="h-8 w-8 text-[#5A5C56] mx-auto" />
          <p className="text-sm font-bold text-[#242521]">
            No bookings found in this view.
          </p>
          <Button size="sm" onClick={() => onNavigate('/worker/tasks')}>
            Browse Available Tasks
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredBookings.map((b) => {
            const econ = calculateUnitEconomics(
              b.amountInr,
              config.commissionRate
            );
            const canDispute =
              b.state === 'IN_PROGRESS' ||
              b.state === 'SUBMITTED_FOR_APPROVAL' ||
              b.state === 'ESCROW_FUNDED';

            return (
              <Card key={b.id} className="space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={getBookingStateBadgeVariant(b.state)}>
                        {formatBookingStateLabel(b.state)}
                      </Badge>
                      <Badge variant="neutral">
                        #{b.id.toUpperCase()} · {b.source.replace('_', ' ')}
                      </Badge>
                      <span className="text-xs text-[#5A5C56]">
                        Customer: <strong>{b.customerName}</strong>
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
                      {b.workMode !== 'REMOTE' && (
                        <span className="text-[#242521] font-semibold">
                          {b.scopeSnapshot.exactAddressUnlocked
                            ? `Unlocked Site: ${b.scopeSnapshot.areaLabel}`
                            : `Masked Area: ${b.scopeSnapshot.areaLabel}`}
                        </span>
                      )}
                    </div>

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

                    {b.deliverable && (
                      <div className="rounded-xl border border-[#38765A]/25 bg-[#EBF3EF] p-3 space-y-1 text-xs">
                        <p className="font-bold text-[#244E3B]">
                          Submitted Deliverable Package
                        </p>
                        <p className="font-semibold text-[#242521]">
                          File: {b.deliverable.fileName}
                        </p>
                        <p className="text-[#5A5C56]">{b.deliverable.note}</p>
                      </div>
                    )}
                  </div>

                  <div className="lg:w-64 shrink-0 flex flex-col justify-between gap-3 border-t lg:border-t-0 lg:border-l border-[#E2DED4] pt-3 lg:pt-0 lg:pl-5">
                    <div>
                      <p className="text-[11px] font-semibold uppercase text-[#5A5C56]">
                        Settlement Economics
                      </p>
                      <p className="text-xl font-extrabold text-[#242521]">
                        {formatINR(econ.workerNet)}
                        <span className="text-xs font-normal text-[#5A5C56]">
                          {' '}
                          net payout
                        </span>
                      </p>
                      <p className="text-[11px] text-[#5A5C56] mt-0.5">
                        Gross GMV: {formatINR(econ.grossAmount)} ({econ.commissionPercent}% fee)
                      </p>
                    </div>

                    <div className="space-y-2">
                      {b.state === 'ESCROW_FUNDED' && (
                        <Button
                          fullWidth
                          size="sm"
                          onClick={() => startBookingWork(b.id)}
                        >
                          Start Work
                        </Button>
                      )}

                      {b.state === 'IN_PROGRESS' && (
                        <Button
                          fullWidth
                          size="sm"
                          leftIcon={<UploadCloud className="h-3.5 w-3.5" />}
                          onClick={() => setActiveDeliverableBooking(b)}
                        >
                          Submit Deliverable
                        </Button>
                      )}

                      {b.workMode === 'ONSITE' && !b.safetyCheckedInAt && (
                        <Button
                          fullWidth
                          variant="outline"
                          size="sm"
                          leftIcon={
                            <ShieldCheck className="h-3.5 w-3.5 text-[#38765A]" />
                          }
                          onClick={() => recordSafetyCheckIn(b.id)}
                        >
                          Charter Safety Check-in
                        </Button>
                      )}

                      {b.safetyCheckedInAt && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#38765A]">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          On-site Check-in Recorded
                        </span>
                      )}

                      {b.state === 'SUBMITTED_FOR_APPROVAL' && (
                        <Badge variant="warning">
                          Client Reviewing Deliverables
                        </Badge>
                      )}

                      {b.state === 'COMPLETED_PAID' && (
                        <Badge
                          variant="success"
                          icon={<CheckCircle2 className="h-3.5 w-3.5" />}
                        >
                          Funds Released to Ledger
                        </Badge>
                      )}

                      {b.state === 'DISPUTED' && (
                        <Badge
                          variant="error"
                          icon={<ShieldAlert className="h-3.5 w-3.5" />}
                        >
                          In Admin Dispute Arbitration
                        </Badge>
                      )}

                      {canDispute && (
                        <Button
                          fullWidth
                          variant="ghost"
                          size="sm"
                          leftIcon={
                            <AlertTriangle className="h-3.5 w-3.5 text-[#EF4444]" />
                          }
                          onClick={() => setDisputeBooking(b)}
                        >
                          Report Issue / Dispute
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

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
              Submitting transitions this booking to{' '}
              <strong>Submitted for Approval</strong>. The client is alerted to
              inspect and release your 90% net escrow payout.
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
            <Button type="submit">Submit Deliverable</Button>
          </div>
        </form>
      </Modal>

      <DisputeModal
        booking={disputeBooking}
        isOpen={Boolean(disputeBooking)}
        onClose={() => setDisputeBooking(null)}
      />
    </div>
  );
};
