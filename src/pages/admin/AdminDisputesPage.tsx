import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  FileText,
  Lock,
  RotateCcw,
  Scale,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import {
  Booking,
  DisputeCase,
  DisputeReason,
  DisputeResolutionStatus,
} from '../../types';
import { useMarketplace } from '../../context/MarketplaceContext';
import { formatINR } from '../../utils/currency';
import { formatShortDate } from '../../utils/date';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Modal } from '../../components/common/Modal';
import { Tabs } from '../../components/common/Tabs';

interface AdminDisputesPageProps {
  onNavigate: (path: string) => void;
}

type DisputeFilterTab = 'ALL' | 'OPEN' | 'RESOLVED';

export const AdminDisputesPage: React.FC<AdminDisputesPageProps> = ({
  onNavigate,
}) => {
  const { disputes, bookings, resolveDispute } = useMarketplace();

  const [activeTab, setActiveTab] = useState<DisputeFilterTab>('ALL');

  // Arbitration execution modal
  const [selectedDispute, setSelectedDispute] = useState<DisputeCase | null>(
    null
  );
  const [outcome, setOutcome] = useState<
    'RESOLVED_REFUND_CUSTOMER' | 'RESOLVED_RELEASE_WORKER'
  >('RESOLVED_REFUND_CUSTOMER');
  const [resolutionNote, setResolutionNote] = useState(
    'Deliverable inspected against locked scope specifications.'
  );

  const openCount = useMemo(
    () => disputes.filter((d) => d.status === 'OPEN').length,
    [disputes]
  );
  const resolvedCount = useMemo(
    () => disputes.filter((d) => d.status !== 'OPEN').length,
    [disputes]
  );

  const filteredDisputes = useMemo(() => {
    return disputes.filter((d) => {
      if (activeTab === 'OPEN') return d.status === 'OPEN';
      if (activeTab === 'RESOLVED') return d.status !== 'OPEN';
      return true;
    });
  }, [disputes, activeTab]);

  const handleExecuteResolution = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDispute) return;
    resolveDispute(
      selectedDispute.id,
      outcome,
      resolutionNote.trim() || 'Admin arbitration judgment executed.'
    );
    setSelectedDispute(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#242521]">
              Dispute Resolution &amp; Arbitration Desk
            </h1>
            <Badge variant="error" icon={<Scale className="h-3.5 w-3.5" />}>
              Multi-Party Arbitration
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-[#5A5C56] mt-0.5">
            Module 09: Inspect evidence, review locked scope contracts, and execute binding escrow release or refund actions.
          </p>
        </div>

        <Tabs<DisputeFilterTab>
          activeTab={activeTab}
          onChange={setActiveTab}
          tabs={[
            { id: 'ALL', label: 'All Cases', count: disputes.length },
            { id: 'OPEN', label: 'Open Disputes', count: openCount },
            { id: 'RESOLVED', label: 'Resolved Cases', count: resolvedCount },
          ]}
        />
      </div>

      {/* Escrow Freeze Legal Banner */}
      <Card surface="tint" className="flex items-start gap-3 text-xs text-[#244E3B]">
        <ShieldAlert className="h-5 w-5 text-[#EF4444] shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <p className="font-bold">
            Automated Escrow Asset Freeze:
          </p>
          <p className="leading-relaxed">
            When a dispute is raised by either party, settlement payouts are immediately frozen in mock escrow.
            HIREME administrators review the immutable deliverable snapshot to render fair decisions under Indian contract standards.
          </p>
        </div>
      </Card>

      {/* Disputes List */}
      {filteredDisputes.length === 0 ? (
        <Card surface="sand" className="text-center py-12 text-xs text-[#5A5C56]">
          <CheckCircle2 className="h-8 w-8 text-[#10B981] mx-auto mb-2" />
          <p className="text-sm font-bold text-[#242521]">
            No dispute cases in this view.
          </p>
          <p>The marketplace is operating smoothly with zero active arbitration holds.</p>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredDisputes.map((caseItem) => {
            const booking = bookings.find((b) => b.id === caseItem.bookingId);
            const isOpen = caseItem.status === 'OPEN';

            return (
              <Card key={caseItem.id} className="space-y-3.5">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant={isOpen ? 'error' : 'success'}>
                        {caseItem.status.replace(/_/g, ' ')}
                      </Badge>
                      <Badge variant="neutral">Case #{caseItem.id.toUpperCase()}</Badge>
                      <span className="text-xs text-[#5A5C56]">
                        Raised on {formatShortDate(caseItem.createdAt)} by{' '}
                        <strong>{caseItem.raisedByName}</strong>
                      </span>
                    </div>

                    <h2 className="text-base font-bold text-[#242521] mt-1">
                      Reason: {caseItem.reason}
                    </h2>
                    <p className="text-xs text-[#5A5C56]">
                      Booking: <strong>{booking?.title ?? 'Direct Service Job'}</strong>
                    </p>
                  </div>

                  {booking && (
                    <div className="text-left sm:text-right shrink-0">
                      <p className="text-[11px] font-semibold text-[#5A5C56]">
                        Frozen Escrow Amount
                      </p>
                      <p className="text-lg font-extrabold text-[#EF4444]">
                        {formatINR(booking.amountInr)}
                      </p>
                    </div>
                  )}
                </div>

                {/* Evidence & Argument Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl border border-[#E2DED4] bg-[#FAF9F6] p-3 space-y-1">
                    <p className="font-bold text-[#242521]">Dispute Statement:</p>
                    <p className="text-[#5A5C56] leading-relaxed">
                      {caseItem.description}
                    </p>
                  </div>

                  <div className="rounded-xl border border-[#E2DED4] bg-[#FAF9F6] p-3 space-y-1">
                    <p className="font-bold text-[#242521]">Evidence Attachment:</p>
                    <p className="text-[#5A5C56] leading-relaxed">
                      {caseItem.evidenceNote}
                    </p>
                  </div>
                </div>

                {/* Scope Snapshot Context */}
                {booking && (
                  <div className="rounded-xl border border-[#E2DED4] bg-white p-3 space-y-1 text-xs">
                    <p className="font-bold text-[#242521] flex items-center gap-1.5">
                      <Lock className="h-3.5 w-3.5 text-[#38765A]" />
                      Locked Deliverable Scope at Booking Time:
                    </p>
                    <ul className="space-y-0.5 text-[#5A5C56]">
                      {booking.scopeSnapshot.deliverables.map((item) => (
                        <li key={item}>· {item}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Resolution Summary if already resolved */}
                {caseItem.resolutionNote && (
                  <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-900 space-y-1">
                    <p className="font-bold flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#10B981]" />
                      Resolution Judgment Logged:
                    </p>
                    <p>{caseItem.resolutionNote}</p>
                    {caseItem.resolvedAt && (
                      <p className="text-[11px] text-emerald-700">
                        Resolved on {formatShortDate(caseItem.resolvedAt)}
                      </p>
                    )}
                  </div>
                )}

                {/* Action Bar */}
                {isOpen && (
                  <div className="pt-2 border-t border-[#E2DED4] flex items-center justify-end">
                    <Button
                      size="sm"
                      onClick={() => setSelectedDispute(caseItem)}
                    >
                      Arbitrate &amp; Execute Settlement
                    </Button>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}

      {/* Arbitration Modal */}
      <Modal
        isOpen={Boolean(selectedDispute)}
        onClose={() => setSelectedDispute(null)}
        title="Execute Binding Arbitration Settlement"
        subtitle={`Case #${selectedDispute?.id.toUpperCase()}`}
        maxWidth="md"
      >
        <form onSubmit={handleExecuteResolution} className="space-y-4">
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
            <p className="font-semibold">
              Warning: Executing this arbitration releases or refunds the simulated escrow balance immediately.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1.5">
              Arbitration Ruling Outcome
            </label>
            <div className="space-y-2">
              <label className="flex items-center gap-2 text-xs font-semibold text-[#242521] cursor-pointer">
                <input
                  type="radio"
                  name="outcome"
                  checked={outcome === 'RESOLVED_REFUND_CUSTOMER'}
                  onChange={() => setOutcome('RESOLVED_REFUND_CUSTOMER')}
                  className="accent-[#38765A]"
                />
                <span>Refund 100% of Escrow Funds to Customer (Incomplete Work)</span>
              </label>

              <label className="flex items-center gap-2 text-xs font-semibold text-[#242521] cursor-pointer">
                <input
                  type="radio"
                  name="outcome"
                  checked={outcome === 'RESOLVED_RELEASE_WORKER'}
                  onChange={() => setOutcome('RESOLVED_RELEASE_WORKER')}
                  className="accent-[#38765A]"
                />
                <span>Release Net Escrow to Worker (Deliverable Met Locked Scope)</span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
              Arbitration Findings &amp; Rationale Note
            </label>
            <textarea
              rows={3}
              required
              value={resolutionNote}
              onChange={(e) => setResolutionNote(e.target.value)}
              placeholder="State the evidence basis and deliverable inspection conclusion..."
              className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm text-[#242521]"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[#E2DED4]">
            <Button
              type="button"
              variant="outline"
              onClick={() => setSelectedDispute(null)}
            >
              Cancel
            </Button>
            <Button type="submit">
              Execute Final Settlement
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
