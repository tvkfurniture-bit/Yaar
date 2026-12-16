import React, { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Download,
  FileText,
  IndianRupee,
  Receipt,
  ShieldCheck,
} from 'lucide-react';
import { LedgerEntry } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useMarketplace } from '../../context/MarketplaceContext';
import { formatINR } from '../../utils/currency';
import { formatShortDate } from '../../utils/date';
import { Badge, getEscrowBadgeVariant } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Modal } from '../../components/common/Modal';

interface WorkerEarningsPageProps {
  onNavigate: (path: string) => void;
}

export const WorkerEarningsPage: React.FC<WorkerEarningsPageProps> = ({
  onNavigate,
}) => {
  const { currentUser } = useAuth();
  const { users, ledger } = useMarketplace();

  // Active worker profile
  const worker = useMemo(() => {
    if (currentUser?.workerProfile) return currentUser;
    return users.find((u) => u.id === 'user-priya') ?? users[0];
  }, [currentUser, users]);

  const profile = worker?.workerProfile;

  // Ledger entries for this worker
  const myLedger = useMemo(
    () => (worker ? ledger.filter((l) => l.workerId === worker.id) : []),
    [ledger, worker]
  );

  // Financial aggregates
  const totalGrossGMV = useMemo(
    () => myLedger.reduce((sum, item) => sum + item.grossAmountInr, 0),
    [myLedger]
  );

  const totalPlatformFees = useMemo(
    () => myLedger.reduce((sum, item) => sum + item.platformFeeInr, 0),
    [myLedger]
  );

  const totalNetReleased = useMemo(
    () =>
      myLedger
        .filter((l) => l.status === 'RELEASED')
        .reduce((sum, item) => sum + item.workerNetInr, 0),
    [myLedger]
  );

  const heldInEscrow = useMemo(
    () =>
      myLedger
        .filter((l) => l.status === 'HELD_IN_ESCROW')
        .reduce((sum, item) => sum + item.workerNetInr, 0),
    [myLedger]
  );

  // Invoice Inspection Modal
  const [selectedInvoice, setSelectedInvoice] = useState<LedgerEntry | null>(
    null
  );

  if (!worker || !profile) {
    return (
      <Card surface="sand" className="text-center py-12">
        <p className="text-base font-bold text-[#242521]">
          No worker profile active.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#242521]">
              Earnings &amp; Transparent Financial Ledger
            </h1>
            <Badge variant="brand">10% Platform Fee Standard</Badge>
          </div>
          <p className="text-xs sm:text-sm text-[#5A5C56] mt-0.5">
            Module 09: Double-entry audit ledger tracking gross transaction GMV, platform commission, and net payouts.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          leftIcon={<Download className="h-4 w-4" />}
          onClick={() => window.print()}
        >
          Download Ledger Statement
        </Button>
      </div>

      {/* Financial Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <div className="flex items-center justify-between text-[#5A5C56]">
            <span className="text-xs font-bold uppercase tracking-wider">
              Net Settled to Bank
            </span>
            <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#38765A]">
            {formatINR(totalNetReleased)}
          </p>
          <p className="mt-0.5 text-[11px] text-[#5A5C56]">
            Released upon client sign-off
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between text-[#5A5C56]">
            <span className="text-xs font-bold uppercase tracking-wider">
              Pending in Escrow
            </span>
            <Clock className="h-4 w-4 text-[#F59E0B]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#242521]">
            {formatINR(heldInEscrow)}
          </p>
          <p className="mt-0.5 text-[11px] text-[#5A5C56]">
            Safely held in mock escrow
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between text-[#5A5C56]">
            <span className="text-xs font-bold uppercase tracking-wider">
              Total Gross GMV
            </span>
            <ArrowUpRight className="h-4 w-4 text-[#38765A]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#242521]">
            {formatINR(totalGrossGMV)}
          </p>
          <p className="mt-0.5 text-[11px] text-[#5A5C56]">
            Total value of all bookings
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between text-[#5A5C56]">
            <span className="text-xs font-bold uppercase tracking-wider">
              Platform Fees Paid
            </span>
            <ArrowDownRight className="h-4 w-4 text-[#5A5C56]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#5A5C56]">
            {formatINR(totalPlatformFees)}
          </p>
          <p className="mt-0.5 text-[11px] text-[#5A5C56]">
            Transparent 10% fee
          </p>
        </Card>
      </div>

      {/* Transparent Ledger Table */}
      <Card padding="none" className="overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-[#E2DED4] bg-[#FAF9F6] flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#242521]">
              Transaction Settlements Ledger
            </h2>
            <p className="text-xs text-[#5A5C56]">
              Immutable record of every client payment, escrow hold, and net payout.
            </p>
          </div>
          <Badge variant="brand">{myLedger.length} Ledger Entries</Badge>
        </div>

        {myLedger.length === 0 ? (
          <div className="p-8 text-center text-xs text-[#5A5C56]">
            No transactions recorded yet. Completed bookings will appear here.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E2DED4] bg-[#FAF9F6] text-[#5A5C56] uppercase tracking-wider font-bold text-[10px]">
                  <th className="py-3 px-4">Invoice #</th>
                  <th className="py-3 px-4">Booking Title &amp; Client</th>
                  <th className="py-3 px-4">Gross (GMV)</th>
                  <th className="py-3 px-4">Fee (10%)</th>
                  <th className="py-3 px-4">Net Payout</th>
                  <th className="py-3 px-4">Escrow Status</th>
                  <th className="py-3 px-4 text-right">Invoice</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2DED4] bg-white">
                {myLedger.map((entry) => (
                  <tr key={entry.id} className="hover:bg-[#FAF9F6] transition-colors">
                    <td className="py-3 px-4 font-mono font-bold text-[#242521]">
                      {entry.invoiceNumber}
                    </td>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#242521]">
                        {entry.bookingTitle}
                      </p>
                      <p className="text-[11px] text-[#5A5C56]">
                        Client: {entry.customerName} · {formatShortDate(entry.createdAt)}
                      </p>
                    </td>
                    <td className="py-3 px-4 font-semibold text-[#242521]">
                      {formatINR(entry.grossAmountInr)}
                    </td>
                    <td className="py-3 px-4 text-[#EF4444]">
                      -{formatINR(entry.platformFeeInr)}
                    </td>
                    <td className="py-3 px-4 font-bold text-[#38765A]">
                      {formatINR(entry.workerNetInr)}
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant={getEscrowBadgeVariant(entry.status)}>
                        {entry.status.replace(/_/g, ' ')}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedInvoice(entry)}
                        className="font-bold text-[#38765A] hover:underline"
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {/* Worker Protection Charter Summary */}
      <Card surface="tint" className="flex items-start gap-3 text-xs text-[#244E3B]">
        <ShieldCheck className="h-5 w-5 text-[#38765A] shrink-0 mt-0.5" />
        <div className="space-y-1">
          <p className="font-bold text-sm">
            HIREME Transparent Financial Settlement Guarantee
          </p>
          <p className="leading-relaxed">
            All customer funds are deposited in full into mock-escrow before you begin work.
            No cancellation clawbacks after milestone sign-off. The 10% fee covers platform operations,
            conflict protection, and emergency charter coverage.
          </p>
        </div>
      </Card>

      {/* Invoice Modal */}
      <Modal
        isOpen={Boolean(selectedInvoice)}
        onClose={() => setSelectedInvoice(null)}
        title="HIREME Settlement Invoice"
        subtitle={selectedInvoice?.invoiceNumber}
        maxWidth="md"
      >
        {selectedInvoice && (
          <div className="space-y-4">
            <div className="rounded-xl border border-[#E2DED4] bg-[#FAF9F6] p-4 space-y-2 text-xs">
              <div className="flex items-center justify-between border-b border-[#E2DED4] pb-2">
                <span className="font-bold text-[#242521]">
                  HIREME Marketplace Pvt. Ltd.
                </span>
                <span className="font-mono text-[#5A5C56]">
                  {selectedInvoice.invoiceNumber}
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[#5A5C56]">
                <div>
                  <p className="font-semibold text-[#242521]">Billed To (Client):</p>
                  <p>{selectedInvoice.customerName}</p>
                </div>
                <div>
                  <p className="font-semibold text-[#242521]">Settled To (Worker):</p>
                  <p>{selectedInvoice.workerName}</p>
                </div>
              </div>
              <p className="text-[#5A5C56] pt-1">
                Engagement: <strong>{selectedInvoice.bookingTitle}</strong>
              </p>
            </div>

            <div className="rounded-xl border border-[#E2DED4] bg-white p-4 space-y-1.5 text-xs">
              <div className="flex justify-between">
                <span className="text-[#5A5C56]">Gross Booking Value (GMV)</span>
                <span className="font-bold text-[#242521]">
                  {formatINR(selectedInvoice.grossAmountInr)}
                </span>
              </div>
              <div className="flex justify-between text-[#5A5C56]">
                <span>HIREME Platform Commission (10%)</span>
                <span>-{formatINR(selectedInvoice.platformFeeInr)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E2DED4] text-sm font-extrabold text-[#38765A]">
                <span>Net Worker Settlement</span>
                <span>{formatINR(selectedInvoice.workerNetInr)}</span>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-[#5A5C56]">
              <span>Status: {selectedInvoice.status.replace(/_/g, ' ')}</span>
              <span>Settlement Date: {formatShortDate(selectedInvoice.settledAt || selectedInvoice.createdAt)}</span>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-[#E2DED4]">
              <Button
                variant="outline"
                size="sm"
                leftIcon={<FileText className="h-3.5 w-3.5" />}
                onClick={() => window.print()}
              >
                Print Invoice
              </Button>
              <Button
                size="sm"
                onClick={() => setSelectedInvoice(null)}
              >
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
