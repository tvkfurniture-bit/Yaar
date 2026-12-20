import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CalendarCheck,
  CheckCircle2,
  CreditCard,
  FileCheck2,
  FileText,
  Lock,
  MapPin,
  PlusCircle,
  Save,
  Settings,
  ShieldAlert,
  Star,
  Trash2,
} from 'lucide-react';
import { Booking, CityZone, LedgerEntry } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useMarketplace } from '../../context/MarketplaceContext';
import { calculateUnitEconomics, formatINR } from '../../utils/currency';
import { formatShortDate, formatSlotLabel } from '../../utils/date';
import {
  Badge,
  formatBookingStateLabel,
  getBookingStateBadgeVariant,
  getEscrowBadgeVariant,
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

type PortalSectionTab = 'BOOKINGS' | 'PAYMENTS' | 'REVIEWS' | 'SETTINGS';
type CustomerBookingFilter =
  | 'ALL'
  | 'PENDING_ESCROW'
  | 'IN_PROGRESS'
  | 'NEEDS_REVIEW'
  | 'COMPLETED';

export const CustomerBookingsPage: React.FC<CustomerBookingsPageProps> = ({
  onNavigate,
}) => {
  const { currentUser } = useAuth();
  const {
    users,
    bookings,
    ledger,
    reviews,
    config,
    addCustomerAddress,
    removeCustomerAddress,
    updateCustomerSettings,
  } = useMarketplace();

  const activeCustomer = useMemo(() => {
    if (currentUser?.role === 'CUSTOMER' || currentUser?.role === 'BUSINESS') {
      return currentUser;
    }
    return users.find((u) => u.id === 'user-rahul') ?? users[0];
  }, [currentUser, users]);

  const customerId = activeCustomer.id;

  const [sectionTab, setSectionTab] = useState<PortalSectionTab>('BOOKINGS');
  const [bookingFilter, setBookingFilter] =
    useState<CustomerBookingFilter>('ALL');

  const [escrowModalBooking, setEscrowModalBooking] = useState<Booking | null>(
    null
  );
  const [milestoneSignOffBooking, setMilestoneSignOffBooking] =
    useState<Booking | null>(null);
  const [disputeBooking, setDisputeBooking] = useState<Booking | null>(null);
  const [invoiceModalEntry, setInvoiceModalEntry] =
    useState<LedgerEntry | null>(null);

  // Customer Settings local form state
  const [addrLabel, setAddrLabel] = useState('');
  const [addrCity, setAddrCity] = useState<CityZone>('Kolkata');
  const [addrArea, setAddrArea] = useState('');
  const [addrLandmark, setAddrLandmark] = useState('');
  const [preferredRail, setPreferredRail] = useState<
    'UPI' | 'NETBANKING' | 'CARD'
  >(activeCustomer.preferredPaymentRail ?? 'UPI');
  const [quoteAlerts, setQuoteAlerts] = useState(
    activeCustomer.customerNotificationPrefs?.quotationAlerts ?? true
  );
  const [escrowAlerts, setEscrowAlerts] = useState(
    activeCustomer.customerNotificationPrefs?.escrowUpdates ?? true
  );
  const [deliverableAlerts, setDeliverableAlerts] = useState(
    activeCustomer.customerNotificationPrefs?.deliverableAlerts ?? true
  );

  const myBookings = useMemo(
    () => bookings.filter((b) => b.customerId === customerId),
    [bookings, customerId]
  );

  const myLedger = useMemo(
    () => ledger.filter((l) => l.customerId === customerId),
    [ledger, customerId]
  );

  const myReviewsGiven = useMemo(
    () => reviews.filter((r) => r.customerId === customerId),
    [reviews, customerId]
  );

  const filteredBookings = useMemo(() => {
    return myBookings.filter((b) => {
      if (bookingFilter === 'PENDING_ESCROW') return b.state === 'ACCEPTED';
      if (bookingFilter === 'IN_PROGRESS') {
        return b.state === 'ESCROW_FUNDED' || b.state === 'IN_PROGRESS';
      }
      if (bookingFilter === 'NEEDS_REVIEW') {
        return b.state === 'SUBMITTED_FOR_APPROVAL';
      }
      if (bookingFilter === 'COMPLETED') {
        return b.state === 'COMPLETED_PAID' || b.state === 'RESOLVED';
      }
      return true;
    });
  }, [myBookings, bookingFilter]);

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addrLabel.trim() || !addrArea.trim()) return;
    addCustomerAddress(customerId, {
      label: addrLabel.trim(),
      city: addrCity,
      area: addrArea.trim(),
      landmark: addrLandmark.trim() || 'Main Road',
      isDefault: (activeCustomer.savedAddresses ?? []).length === 0,
    });
    setAddrLabel('');
    setAddrArea('');
    setAddrLandmark('');
  };

  const handleSavePreferences = (e: React.FormEvent) => {
    e.preventDefault();
    updateCustomerSettings(customerId, {
      preferredPaymentRail: preferredRail,
      customerNotificationPrefs: {
        quotationAlerts: quoteAlerts,
        escrowUpdates: escrowAlerts,
        deliverableAlerts,
      },
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#242521]">
            Bookings, Payments, Reviews &amp; Settings
          </h1>
          <p className="text-xs sm:text-sm text-[#5A5C56] mt-0.5">
            Manage escrow lifecycle, inspect settlement invoices, track reviews given, and configure your address book.
          </p>
        </div>
      </div>

      {/* Primary Customer Portal Section Tabs */}
      <Tabs<PortalSectionTab>
        variant="underline"
        activeTab={sectionTab}
        onChange={setSectionTab}
        tabs={[
          { id: 'BOOKINGS', label: 'My Bookings', count: myBookings.length },
          {
            id: 'PAYMENTS',
            label: 'Payments & Invoices',
            count: myLedger.length,
          },
          {
            id: 'REVIEWS',
            label: 'Reviews Given',
            count: myReviewsGiven.length,
          },
          {
            id: 'SETTINGS',
            label: 'Customer Settings',
            icon: <Settings className="h-3.5 w-3.5" />,
          },
        ]}
      />

      {/* SECTION 1: MY BOOKINGS */}
      {sectionTab === 'BOOKINGS' && (
        <div className="space-y-4">
          <Tabs<CustomerBookingFilter>
            activeTab={bookingFilter}
            onChange={setBookingFilter}
            tabs={[
              { id: 'ALL', label: 'All', count: myBookings.length },
              {
                id: 'PENDING_ESCROW',
                label: 'Fund Escrow',
                count: myBookings.filter((b) => b.state === 'ACCEPTED').length,
              },
              {
                id: 'IN_PROGRESS',
                label: 'In Progress',
                count: myBookings.filter(
                  (b) => b.state === 'ESCROW_FUNDED' || b.state === 'IN_PROGRESS'
                ).length,
              },
              {
                id: 'NEEDS_REVIEW',
                label: 'Needs Review',
                count: myBookings.filter(
                  (b) => b.state === 'SUBMITTED_FOR_APPROVAL'
                ).length,
              },
              {
                id: 'COMPLETED',
                label: 'Completed',
                count: myBookings.filter(
                  (b) => b.state === 'COMPLETED_PAID' || b.state === 'RESOLVED'
                ).length,
              },
            ]}
          />

          {filteredBookings.length === 0 ? (
            <Card surface="sand" className="text-center py-12 space-y-3">
              <CalendarCheck className="h-8 w-8 text-[#5A5C56] mx-auto" />
              <h2 className="text-base font-bold text-[#242521]">
                No bookings found in this view.
              </h2>
              <Button size="sm" onClick={() => onNavigate('/services')}>
                Explore Services Directory
              </Button>
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredBookings.map((b) => {
                const econ = calculateUnitEconomics(
                  b.amountInr,
                  config.commissionRate
                );
                const ledgerEntry = ledger.find((l) => l.bookingId === b.id);

                return (
                  <Card key={b.id} className="space-y-4">
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                      <div className="space-y-2 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant={getBookingStateBadgeVariant(b.state)}>
                            {formatBookingStateLabel(b.state)}
                          </Badge>
                          <Badge variant="neutral">
                            #{b.id.toUpperCase()}
                          </Badge>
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

                        <div className="rounded-xl border border-[#E2DED4] bg-[#FAF9F6] p-3 space-y-1.5 text-xs">
                          <p className="font-bold text-[#242521] flex items-center gap-1.5">
                            <Lock className="h-3.5 w-3.5 text-[#38765A]" />
                            Agreed Scope Snapshot (Locked)
                          </p>
                          <ul className="space-y-1 text-[#5A5C56]">
                            {b.scopeSnapshot.deliverables.map((item) => (
                              <li
                                key={item}
                                className="flex items-center gap-1.5"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5 text-[#38765A] shrink-0" />
                                <span>{item}</span>
                              </li>
                            ))}
                          </ul>
                        </div>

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

                      <div className="lg:w-64 shrink-0 flex flex-col justify-between gap-3 border-t lg:border-t-0 lg:border-l border-[#E2DED4] pt-3 lg:pt-0 lg:pl-5">
                        <div>
                          <p className="text-[11px] font-semibold uppercase text-[#5A5C56]">
                            Total Escrow Amount
                          </p>
                          <p className="text-2xl font-extrabold text-[#242521]">
                            {formatINR(econ.grossAmount)}
                          </p>
                          <p className="text-[11px] text-[#5A5C56] mt-0.5">
                            Worker receives net {formatINR(econ.workerNet)} upon
                            your approval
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

                          {(b.state === 'ESCROW_FUNDED' ||
                            b.state === 'IN_PROGRESS') && (
                            <div className="rounded-xl bg-blue-50 border border-blue-200 p-2.5 text-[11px] text-blue-900">
                              {b.state === 'ESCROW_FUNDED'
                                ? 'Funds held safely in escrow. Waiting for worker to start.'
                                : 'Worker is actively completing agreed deliverables.'}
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
                                  onClick={() =>
                                    setInvoiceModalEntry(ledgerEntry)
                                  }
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
        </div>
      )}

      {/* SECTION 2: PAYMENTS & INVOICES LEDGER */}
      {sectionTab === 'PAYMENTS' && (
        <Card padding="none" className="overflow-hidden">
          <div className="p-4 border-b border-[#E2DED4] bg-[#FAF9F6] flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#242521]">
                Escrow Payments &amp; Downloadable Invoices
              </h2>
              <p className="text-xs text-[#5A5C56]">
                Complete history of simulated escrow deposits, platform fees, and released invoices.
              </p>
            </div>
            <Badge variant="brand">{myLedger.length} Invoices</Badge>
          </div>
          {myLedger.length === 0 ? (
            <div className="p-8 text-center text-xs text-[#5A5C56]">
              No escrow transactions yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E2DED4] bg-[#FAF9F6] text-[#5A5C56] uppercase font-bold text-[10px]">
                    <th className="py-3 px-4">Invoice #</th>
                    <th className="py-3 px-4">Engagement &amp; Worker</th>
                    <th className="py-3 px-4">Total Paid</th>
                    <th className="py-3 px-4">Platform Fee</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">PDF / Print</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2DED4] bg-white">
                  {myLedger.map((entry) => (
                    <tr key={entry.id} className="hover:bg-[#FAF9F6]">
                      <td className="py-3 px-4 font-mono font-bold text-[#242521]">
                        {entry.invoiceNumber}
                      </td>
                      <td className="py-3 px-4">
                        <p className="font-semibold text-[#242521]">
                          {entry.bookingTitle}
                        </p>
                        <p className="text-[11px] text-[#5A5C56]">
                          {entry.workerName} · {formatShortDate(entry.createdAt)}
                        </p>
                      </td>
                      <td className="py-3 px-4 font-bold text-[#242521]">
                        {formatINR(entry.grossAmountInr)}
                      </td>
                      <td className="py-3 px-4 text-[#5A5C56]">
                        {formatINR(entry.platformFeeInr)} (
                        {Math.round(entry.commissionRate * 100)}%)
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant={getEscrowBadgeVariant(entry.status)}>
                          {entry.status.replace(/_/g, ' ')}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => setInvoiceModalEntry(entry)}
                          className="font-bold text-[#38765A] hover:underline"
                        >
                          Preview Invoice
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      )}

      {/* SECTION 3: REVIEWS GIVEN */}
      {sectionTab === 'REVIEWS' && (
        <div className="space-y-4">
          {myReviewsGiven.length === 0 ? (
            <Card surface="sand" className="text-center py-10 text-xs text-[#5A5C56]">
              You have not submitted any verified reviews yet. Release an escrow milestone to rate a professional.
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myReviewsGiven.map((rev) => {
                const worker = users.find((u) => u.id === rev.workerId);
                return (
                  <Card key={rev.id} className="space-y-2.5">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold text-[#242521]">
                          For {worker?.name ?? 'HIREME Professional'}
                        </p>
                        <p className="text-[11px] text-[#5A5C56]">
                          Submitted {formatShortDate(rev.createdAt)}
                        </p>
                      </div>
                      <Badge
                        variant="success"
                        icon={<Star className="h-3 w-3 fill-current" />}
                      >
                        {rev.rating.toFixed(1)}
                      </Badge>
                    </div>
                    <p className="text-xs text-[#242521] leading-relaxed">
                      &ldquo;{rev.comment}&rdquo;
                    </p>
                    <div className="flex flex-wrap gap-3 text-[11px] text-[#5A5C56]">
                      <span>Communication: {rev.communicationScore}/5</span>
                      <span>Punctuality: {rev.punctualityScore}/5</span>
                      <span>Quality: {rev.qualityScore}/5</span>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SECTION 4: CUSTOMER SETTINGS (Address Book, Payments, Notifications) */}
      {sectionTab === 'SETTINGS' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#E2DED4] pb-3">
              <div>
                <h2 className="text-base font-bold text-[#242521]">
                  Privacy-Guarded Address Book
                </h2>
                <p className="text-xs text-[#5A5C56]">
                  Exact landmarks unlock only after you fund booking escrow.
                </p>
              </div>
              <MapPin className="h-4 w-4 text-[#38765A]" />
            </div>

            <div className="space-y-2">
              {(activeCustomer.savedAddresses ?? []).map((addr) => (
                <div
                  key={addr.id}
                  className="rounded-xl border border-[#E2DED4] bg-[#FAF9F6] p-3 flex items-center justify-between gap-2 text-xs"
                >
                  <div>
                    <p className="font-bold text-[#242521]">
                      {addr.label}{' '}
                      <span className="font-normal text-[#38765A]">
                        ({addr.city})
                      </span>
                    </p>
                    <p className="text-[#5A5C56]">
                      {addr.area} · {addr.landmark}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeCustomerAddress(customerId, addr.id)}
                    className="text-[#EF4444] p-1 hover:bg-red-50 rounded-lg"
                    aria-label="Remove address"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>

            <form
              onSubmit={handleAddAddress}
              className="space-y-2.5 pt-2 border-t border-[#E2DED4]"
            >
              <p className="text-xs font-bold uppercase text-[#5A5C56]">
                Add New Site / Home Area
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={addrLabel}
                  onChange={(e) => setAddrLabel(e.target.value)}
                  placeholder="Label (e.g. Salt Lake Office)"
                  className="rounded-lg border border-[#E2DED4] px-3 py-1.5 text-xs"
                />
                <select
                  value={addrCity}
                  onChange={(e) => setAddrCity(e.target.value as CityZone)}
                  className="rounded-lg border border-[#E2DED4] bg-white px-3 py-1.5 text-xs"
                >
                  <option value="Kolkata">Kolkata</option>
                  <option value="Bengaluru">Bengaluru</option>
                  <option value="Pune">Pune</option>
                </select>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  value={addrArea}
                  onChange={(e) => setAddrArea(e.target.value)}
                  placeholder="Neighborhood / Sector"
                  className="rounded-lg border border-[#E2DED4] px-3 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={addrLandmark}
                  onChange={(e) => setAddrLandmark(e.target.value)}
                  placeholder="Landmark (unlocked post-escrow)"
                  className="rounded-lg border border-[#E2DED4] px-3 py-1.5 text-xs"
                />
              </div>
              <Button
                type="submit"
                size="sm"
                leftIcon={<PlusCircle className="h-3.5 w-3.5" />}
              >
                Save Address
              </Button>
            </form>
          </Card>

          <Card className="space-y-4">
            <div className="flex items-center justify-between border-b border-[#E2DED4] pb-3">
              <div>
                <h2 className="text-base font-bold text-[#242521]">
                  Payment Rail &amp; Notification Rules
                </h2>
                <p className="text-xs text-[#5A5C56]">
                  Configure default simulated escrow checkout and alert triggers.
                </p>
              </div>
              <CreditCard className="h-4 w-4 text-[#38765A]" />
            </div>

            <form onSubmit={handleSavePreferences} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1.5">
                  Default Escrow Payment Rail
                </label>
                <select
                  value={preferredRail}
                  onChange={(e) =>
                    setPreferredRail(
                      e.target.value as 'UPI' | 'NETBANKING' | 'CARD'
                    )
                  }
                  className="w-full rounded-lg border border-[#E2DED4] bg-white px-3 py-2 text-sm font-semibold text-[#242521]"
                >
                  <option value="UPI">UPI Instant (GPay / PhonePe / BHIM)</option>
                  <option value="NETBANKING">Corporate NetBanking</option>
                  <option value="CARD">RuPay / Visa / Mastercard</option>
                </select>
              </div>

              <div className="space-y-2 pt-1">
                <p className="text-xs font-bold uppercase text-[#5A5C56]">
                  Notification Rules
                </p>
                <label className="flex items-center gap-2 text-xs font-semibold text-[#242521] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={quoteAlerts}
                    onChange={(e) => setQuoteAlerts(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#38765A]"
                  />
                  <span>Alert me when new worker quotations arrive</span>
                </label>
                <label className="flex items-center gap-2 text-xs font-semibold text-[#242521] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={escrowAlerts}
                    onChange={(e) => setEscrowAlerts(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#38765A]"
                  />
                  <span>Escrow deposit &amp; release receipt notifications</span>
                </label>
                <label className="flex items-center gap-2 text-xs font-semibold text-[#242521] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={deliverableAlerts}
                    onChange={(e) => setDeliverableAlerts(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#38765A]"
                  />
                  <span>Immediate alert when worker uploads deliverables</span>
                </label>
              </div>

              <Button type="submit" leftIcon={<Save className="h-4 w-4" />}>
                Save Customer Settings
              </Button>
            </form>
          </Card>
        </div>
      )}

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
                <span className="font-mono">
                  {invoiceModalEntry.invoiceNumber}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[#5A5C56]">
                <div>
                  <p className="font-bold text-[#242521]">Billed To:</p>
                  <p>{invoiceModalEntry.customerName}</p>
                </div>
                <div>
                  <p className="font-bold text-[#242521]">
                    Worker / Specialist:
                  </p>
                  <p>{invoiceModalEntry.workerName}</p>
                </div>
              </div>
              <p className="text-[#5A5C56] pt-1">
                Engagement: <strong>{invoiceModalEntry.bookingTitle}</strong>
              </p>
            </div>

            <div className="rounded-xl border border-[#E2DED4] bg-white p-4 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[#5A5C56]">
                  Total Paid by Client (Escrow)
                </span>
                <span className="font-bold text-[#242521]">
                  {formatINR(invoiceModalEntry.grossAmountInr)}
                </span>
              </div>
              <div className="flex justify-between text-[#5A5C56]">
                <span>
                  HIREME Platform Fee (
                  {Math.round(invoiceModalEntry.commissionRate * 100)}%)
                </span>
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
