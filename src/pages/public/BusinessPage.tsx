import React, { useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  FileSpreadsheet,
  PlusCircle,
  Receipt,
  Users,
} from 'lucide-react';
import { Booking, CityZone } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useMarketplace } from '../../context/MarketplaceContext';
import { calculateB2BGstInvoice, formatINR } from '../../utils/currency';
import { formatShortDate } from '../../utils/date';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Modal } from '../../components/common/Modal';
import { EscrowPaymentModal } from '../../components/booking/EscrowPaymentModal';

interface BusinessPageProps {
  onNavigate: (path: string) => void;
}

export const BusinessPage: React.FC<BusinessPageProps> = ({ onNavigate }) => {
  const { currentUser, switchPersona } = useAuth();
  const {
    tasks,
    applications,
    bookings,
    ledger,
    postTask,
    shortlistApplication,
    acceptQuotationAndCreateBooking,
  } = useMarketplace();

  const [shiftTitle, setShiftTitle] = useState(
    '5 Warehouse Inventory Assistants for 3 days in Pune'
  );
  const [shiftCity, setShiftCity] = useState<CityZone>('Pune');
  const [shiftArea, setShiftArea] = useState('Chakan Industrial Estate, Pune');
  const [headcount, setHeadcount] = useState<number>(5);
  const [durationDays, setDurationDays] = useState<number>(3);
  const [dailyRate, setDailyRate] = useState<number>(1200);
  const [scheduledDate, setScheduledDate] = useState<string>('2025-05-26');
  const [invoiceModalOpen, setInvoiceModalOpen] = useState(false);
  const [pendingEscrowBooking, setPendingEscrowBooking] =
    useState<Booking | null>(null);

  const isBusinessPersona =
    currentUser?.role === 'BUSINESS' || currentUser?.role === 'CUSTOMER';

  const b2bShifts = useMemo(
    () => tasks.filter((t) => t.isBusinessShift),
    [tasks]
  );

  const b2bLedgerEntries = useMemo(
    () =>
      ledger.filter(
        (l) => l.isB2BInvoice || l.customerId === 'user-techcorp'
      ),
    [ledger]
  );

  const b2bBookings = useMemo(
    () =>
      bookings.filter(
        (b) => b.source === 'B2B_SHIFT' || b.customerId === 'user-techcorp'
      ),
    [bookings]
  );

  const totalB2BGross = b2bLedgerEntries.reduce(
    (sum, item) => sum + item.grossAmountInr,
    0
  );
  const gstSummary = calculateB2BGstInvoice(totalB2BGross);

  const handlePublishShift = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isBusinessPersona || !currentUser) return;

    postTask({
      customerId: currentUser.id,
      customerName: currentUser.companyName || currentUser.name,
      isBusinessShift: true,
      title: shiftTitle.trim(),
      description: `B2B recurring shift requiring ${headcount} verified workers for ${durationDays} day(s) in ${shiftArea}.`,
      categoryId: 'cat-biz',
      categoryName: 'Business Support & Event Ops',
      track: 'BUSINESS_SUPPORT',
      workMode: 'ONSITE',
      city: shiftCity,
      areaLabel: shiftArea.trim() || `${shiftCity} Commercial Zone`,
      scheduleType: durationDays > 1 ? 'MULTI_DAY' : 'SCHEDULED',
      scheduledDate,
      durationDays,
      slotBlock: 'morning',
      budgetType: 'PER_DAY',
      budgetInr: dailyRate,
      headcountRequired: headcount,
      skillsRequired: ['Inventory', 'Event Registration', 'Retail Support'],
      customAttributes: { shiftLength: '8 Hours (Full-Day)' },
      safetyChecked: true,
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <Badge variant="warning" icon={<Building2 className="h-3.5 w-3.5" />}>
            Engine 3 · B2B Workforce Marketplace
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#242521] mt-2">
            Enterprise &amp; SME Bulk Workforce Portal
          </h1>
          <p className="text-sm text-[#5A5C56] mt-1 max-w-2xl">
            Deploy verified teams for warehouse audits, retail festive surges,
            and event operations across Kolkata, Bengaluru, and Pune—with
            consolidated GST invoicing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {currentUser?.role !== 'BUSINESS' && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => switchPersona('business-techcorp')}
            >
              Switch to TechCorp India (B2B)
            </Button>
          )}
          <Button
            variant="outline"
            size="sm"
            leftIcon={<Receipt className="h-4 w-4" />}
            onClick={() => setInvoiceModalOpen(true)}
          >
            Consolidated GST Invoice
          </Button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card>
          <p className="text-xs font-bold uppercase text-[#5A5C56]">
            Active Bulk Shifts
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#242521]">
            {b2bShifts.length}
          </p>
          <p className="text-xs text-[#38765A] mt-0.5">
            Multi-city operations live
          </p>
        </Card>
        <Card>
          <p className="text-xs font-bold uppercase text-[#5A5C56]">
            Dispatched Team Bookings
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#242521]">
            {b2bBookings.length}
          </p>
          <p className="text-xs text-[#5A5C56] mt-0.5">
            Escrow-protected shift engagements
          </p>
        </Card>
        <Card>
          <p className="text-xs font-bold uppercase text-[#5A5C56]">
            Consolidated B2B Spend (incl. GST)
          </p>
          <p className="mt-1 text-2xl font-extrabold text-[#38765A]">
            {formatINR(gstSummary.totalPayable)}
          </p>
          <p className="text-xs text-[#5A5C56] mt-0.5">
            GSTIN: {currentUser?.gstin || '27AAACT1234F1Z5'}
          </p>
        </Card>
      </div>

      {/* Bulk Shift Creator + Roster Management */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <Card className="lg:col-span-5 space-y-4 h-fit">
          <div className="flex items-center gap-2">
            <PlusCircle className="h-5 w-5 text-[#38765A]" />
            <h2 className="text-lg font-bold text-[#242521]">
              Create Bulk Shift Requirement
            </h2>
          </div>

          {!isBusinessPersona && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900 space-y-2">
              <p className="font-semibold">
                Switch to TechCorp India (B2B) to publish bulk workforce shifts.
              </p>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => switchPersona('business-techcorp')}
              >
                Activate TechCorp B2B Persona
              </Button>
            </div>
          )}

          <form onSubmit={handlePublishShift} className="space-y-3">
            <div>
              <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                Shift Title
              </label>
              <input
                type="text"
                value={shiftTitle}
                onChange={(e) => setShiftTitle(e.target.value)}
                required
                className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                  City Zone
                </label>
                <select
                  value={shiftCity}
                  onChange={(e) => setShiftCity(e.target.value as CityZone)}
                  className="w-full rounded-lg border border-[#E2DED4] bg-white px-3 py-2 text-sm"
                >
                  <option value="Pune">Pune</option>
                  <option value="Kolkata">Kolkata</option>
                  <option value="Bengaluru">Bengaluru</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                  Start Date
                </label>
                <input
                  type="date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                Site Area / Hub
              </label>
              <input
                type="text"
                value={shiftArea}
                onChange={(e) => setShiftArea(e.target.value)}
                className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold uppercase text-[#5A5C56] mb-1">
                  Headcount
                </label>
                <input
                  type="number"
                  min={1}
                  max={50}
                  value={headcount}
                  onChange={(e) => setHeadcount(Number(e.target.value))}
                  className="w-full rounded-lg border border-[#E2DED4] px-2.5 py-2 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-[#5A5C56] mb-1">
                  Days
                </label>
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={durationDays}
                  onChange={(e) => setDurationDays(Number(e.target.value))}
                  className="w-full rounded-lg border border-[#E2DED4] px-2.5 py-2 text-sm font-semibold"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-[#5A5C56] mb-1">
                  ₹ / Day
                </label>
                <input
                  type="number"
                  min={500}
                  step={100}
                  value={dailyRate}
                  onChange={(e) => setDailyRate(Number(e.target.value))}
                  className="w-full rounded-lg border border-[#E2DED4] px-2.5 py-2 text-sm font-semibold"
                />
              </div>
            </div>

            <div className="rounded-xl bg-[#FAF9F6] border border-[#E2DED4] p-3 text-xs flex justify-between">
              <span className="text-[#5A5C56]">Estimated Shift Budget:</span>
              <span className="font-extrabold text-[#242521]">
                {formatINR(headcount * durationDays * dailyRate)}
              </span>
            </div>

            <Button type="submit" fullWidth disabled={!isBusinessPersona}>
              Publish Bulk Shift
            </Button>
          </form>
        </Card>

        {/* Multi-Applicant Roster & One-Click Dispatch */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-[#242521]">
              Multi-Applicant Roster &amp; Team Dispatch
            </h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onNavigate('/tasks')}
            >
              View Public Board →
            </Button>
          </div>

          {b2bShifts.map((shift) => {
            const shiftApps = applications.filter((a) => a.taskId === shift.id);
            return (
              <Card key={shift.id} className="space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <Badge variant="warning">{shift.city}</Badge>
                      <Badge variant="neutral">
                        {shift.assignedWorkerIds.length} /{' '}
                        {shift.headcountRequired} Dispatched
                      </Badge>
                    </div>
                    <h3 className="text-base font-bold text-[#242521] mt-1.5">
                      {shift.title}
                    </h3>
                    <p className="text-xs text-[#5A5C56]">
                      {shift.areaLabel} · Starts{' '}
                      {formatShortDate(shift.scheduledDate)} (
                      {shift.durationDays} day{shift.durationDays > 1 ? 's' : ''}
                      )
                    </p>
                  </div>
                  <p className="text-base font-extrabold text-[#242521]">
                    {formatINR(shift.budgetInr)}/day
                  </p>
                </div>

                <div className="border-t border-[#E2DED4] pt-3 space-y-2">
                  <p className="text-xs font-bold uppercase tracking-wide text-[#5A5C56] flex items-center gap-1.5">
                    <Users className="h-3.5 w-3.5 text-[#38765A]" />
                    Applicant Roster ({shiftApps.length})
                  </p>

                  {shiftApps.length === 0 ? (
                    <p className="text-xs text-[#5A5C56] italic">
                      No worker bids yet. Switch to Priya Sharma (Worker) to
                      quote on this shift.
                    </p>
                  ) : (
                    shiftApps.map((app) => (
                      <div
                        key={app.id}
                        className="rounded-xl border border-[#E2DED4] bg-[#FAF9F6] p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-bold text-[#242521]">
                              {app.workerName}
                            </span>
                            <Badge
                              variant={
                                app.status === 'ACCEPTED'
                                  ? 'success'
                                  : app.status === 'SHORTLISTED'
                                    ? 'info'
                                    : 'neutral'
                              }
                            >
                              {app.status}
                            </Badge>
                          </div>
                          <p className="text-xs text-[#5A5C56] mt-0.5">
                            Quote: {formatINR(app.quotedPriceInr)} ·{' '}
                            {app.proposalMessage}
                          </p>
                        </div>

                        {app.status !== 'ACCEPTED' && (
                          <div className="flex items-center gap-2 shrink-0">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => shortlistApplication(app.id)}
                            >
                              {app.status === 'SHORTLISTED'
                                ? 'Unshortlist'
                                : 'Shortlist'}
                            </Button>
                            <Button
                              size="sm"
                              onClick={() => {
                                const bk = acceptQuotationAndCreateBooking(
                                  app.id
                                );
                                if (bk) setPendingEscrowBooking(bk);
                              }}
                            >
                              Dispatch Worker
                            </Button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Consolidated GST Invoice Modal */}
      <Modal
        isOpen={invoiceModalOpen}
        onClose={() => setInvoiceModalOpen(false)}
        title="Master Consolidated GST Invoice & Timesheet"
        subtitle={`GSTIN: ${currentUser?.gstin || '27AAACT1234F1Z5'} · TechCorp India Pvt. Ltd.`}
        maxWidth="lg"
      >
        <div className="space-y-4">
          <div className="rounded-xl border border-[#E2DED4] bg-[#FAF9F6] p-4 space-y-2 text-xs">
            <div className="flex items-center gap-2 font-bold text-[#242521]">
              <FileSpreadsheet className="h-4 w-4 text-[#38765A]" />
              Shift Timesheet Summary ({b2bLedgerEntries.length} Settlements)
            </div>
            <div className="divide-y divide-[#E2DED4]">
              {b2bLedgerEntries.map((entry) => (
                <div
                  key={entry.id}
                  className="py-2 flex items-center justify-between gap-2"
                >
                  <div>
                    <p className="font-semibold text-[#242521]">
                      {entry.bookingTitle}
                    </p>
                    <p className="text-[11px] text-[#5A5C56]">
                      {entry.invoiceNumber} · Worker: {entry.workerName} ·{' '}
                      {entry.status}
                    </p>
                  </div>
                  <span className="font-bold text-[#242521]">
                    {formatINR(entry.grossAmountInr)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-[#E2DED4] bg-white p-4 space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-[#5A5C56]">Taxable Workforce GMV</span>
              <span className="font-semibold">
                {formatINR(gstSummary.baseAmount)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5A5C56]">CGST (9%)</span>
              <span>{formatINR(gstSummary.cgst)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5A5C56]">SGST (9%)</span>
              <span>{formatINR(gstSummary.sgst)}</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-[#E2DED4] text-sm font-extrabold text-[#242521]">
              <span>Consolidated Payable</span>
              <span>{formatINR(gstSummary.totalPayable)}</span>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => window.print()}
              leftIcon={<CheckCircle2 className="h-4 w-4 text-[#38765A]" />}
            >
              Print / Save PDF
            </Button>
            <Button onClick={() => setInvoiceModalOpen(false)}>Done</Button>
          </div>
        </div>
      </Modal>

      <EscrowPaymentModal
        booking={pendingEscrowBooking}
        isOpen={Boolean(pendingEscrowBooking)}
        onClose={() => setPendingEscrowBooking(null)}
      />
    </div>
  );
};
