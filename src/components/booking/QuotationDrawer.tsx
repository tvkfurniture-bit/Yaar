import React, { useEffect, useState } from 'react';
import { CheckCircle2, Paperclip, ShieldCheck, X } from 'lucide-react';
import { MarketplaceTask } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useMarketplace } from '../../context/MarketplaceContext';
import { calculateUnitEconomics, formatINR } from '../../utils/currency';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';

interface QuotationDrawerProps {
  task: MarketplaceTask | null;
  isOpen: boolean;
  onClose: () => void;
}

export const QuotationDrawer: React.FC<QuotationDrawerProps> = ({
  task,
  isOpen,
  onClose,
}) => {
  const { currentUser, switchPersona } = useAuth();
  const { config, submitQuotation } = useMarketplace();

  const [quotedPrice, setQuotedPrice] = useState<number>(1500);
  const [completionDate, setCompletionDate] = useState<string>('2025-05-18');
  const [proposalMessage, setProposalMessage] = useState<string>('');
  const [selectedPortfolioIds, setSelectedPortfolioIds] = useState<string[]>(
    []
  );
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (task) {
      setQuotedPrice(task.budgetInr);
      setCompletionDate(task.scheduledDate);
      setProposalMessage('');
      setSelectedPortfolioIds(
        currentUser?.workerProfile?.portfolio.slice(0, 1).map((p) => p.id) ?? []
      );
      setError('');
    }
  }, [task, currentUser?.workerProfile?.portfolio]);

  if (!isOpen || !task) return null;

  const isWorker =
    currentUser !== null &&
    currentUser.role === 'WORKER' &&
    Boolean(currentUser.workerProfile);

  const econ = calculateUnitEconomics(quotedPrice, config.commissionRate);
  const portfolio = currentUser?.workerProfile?.portfolio ?? [];

  const togglePortfolio = (id: string) => {
    setSelectedPortfolioIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isWorker || !currentUser || !currentUser.workerProfile) return;

    if (!Number.isFinite(quotedPrice) || quotedPrice < 100) {
      setError('Please enter a valid quotation amount of at least ₹100.');
      return;
    }
    if (proposalMessage.trim().length < 15) {
      setError(
        'Please write at least 15 characters explaining your approach.'
      );
      return;
    }

    submitQuotation({
      taskId: task.id,
      workerId: currentUser.id,
      workerName: currentUser.name,
      workerSlug: currentUser.workerProfile.slug,
      workerAvatar: currentUser.avatarUrl,
      workerRating: currentUser.workerProfile.rating,
      quotedPriceInr: Math.round(quotedPrice),
      expectedCompletionDate: completionDate,
      proposalMessage: proposalMessage.trim(),
      attachedPortfolioIds: selectedPortfolioIds,
    });

    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#242521]/50 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-white h-full border-l border-[#E2DED4] shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E2DED4] bg-[#FAF9F6] px-5 py-4">
          <div>
            <Badge variant="brand" className="mb-1.5">
              Zero Application Fee Guarantee
            </Badge>
            <h2 className="text-base sm:text-lg font-bold text-[#242521]">
              Submit Quotation
            </h2>
            <p className="text-xs text-[#5A5C56] line-clamp-1">{task.title}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quotation drawer"
            className="rounded-lg p-1.5 text-[#5A5C56] hover:bg-[#F0EDE5]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto px-5 py-4 space-y-5"
        >
          <div className="rounded-xl border border-[#E2DED4] bg-[#FAF9F6] p-3.5 text-xs space-y-1.5">
            <div className="flex justify-between">
              <span className="text-[#5A5C56]">Customer Budget</span>
              <span className="font-bold text-[#242521]">
                {formatINR(task.budgetInr)} ({task.budgetType.replace('_', ' ')})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5A5C56]">Work Mode &amp; City</span>
              <span className="font-semibold text-[#242521]">
                {task.workMode} · {task.city}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-[#5A5C56]">Target Schedule</span>
              <span className="font-semibold text-[#242521]">
                {task.scheduledDate}
              </span>
            </div>
          </div>

          {!isWorker && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900 space-y-2">
              <p className="font-semibold">
                Switch to a Worker persona to submit a quotation.
              </p>
              <Button
                size="sm"
                variant="secondary"
                onClick={() => switchPersona('worker-priya')}
              >
                Switch to Priya Sharma (Worker)
              </Button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-[#5A5C56] mb-1">
                Your Quote (₹ INR)
              </label>
              <input
                type="number"
                min={100}
                step={50}
                value={quotedPrice}
                onChange={(e) => setQuotedPrice(Number(e.target.value))}
                className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm font-semibold text-[#242521] focus:border-[#38765A] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wide text-[#5A5C56] mb-1">
                Expected Completion
              </label>
              <input
                type="date"
                value={completionDate}
                onChange={(e) => setCompletionDate(e.target.value)}
                className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm text-[#242521] focus:border-[#38765A] focus:outline-none"
              />
            </div>
          </div>

          {/* Transparent Commission Breakdown */}
          <div className="rounded-xl border border-[#38765A]/20 bg-[#EBF3EF] p-3.5 text-xs space-y-1">
            <div className="flex items-center gap-1.5 font-bold text-[#244E3B] mb-1">
              <ShieldCheck className="h-4 w-4" />
              Transparent Worker Net Payout Preview
            </div>
            <div className="flex justify-between text-[#242521]">
              <span>Client Pays (Escrow)</span>
              <span className="font-semibold">
                {formatINR(econ.grossAmount)}
              </span>
            </div>
            <div className="flex justify-between text-[#5A5C56]">
              <span>HIREME Platform Fee ({econ.commissionPercent}%)</span>
              <span>-{formatINR(econ.platformFee)}</span>
            </div>
            <div className="flex justify-between text-[#244E3B] font-extrabold pt-1 border-t border-[#38765A]/15">
              <span>You Receive (Net Settlement)</span>
              <span>{formatINR(econ.workerNet)}</span>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-[#5A5C56] mb-1">
              Proposal Message
            </label>
            <textarea
              rows={4}
              value={proposalMessage}
              onChange={(e) => setProposalMessage(e.target.value)}
              placeholder="Outline your relevant experience, approach, and what you will deliver..."
              className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm text-[#242521] focus:border-[#38765A] focus:outline-none"
            />
          </div>

          {portfolio.length > 0 && (
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#5A5C56] mb-2">
                <Paperclip className="h-3.5 w-3.5 text-[#38765A]" />
                Attach Portfolio Evidence
              </label>
              <div className="space-y-2">
                {portfolio.map((item) => {
                  const selected = selectedPortfolioIds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => togglePortfolio(item.id)}
                      className={[
                        'w-full flex items-center justify-between gap-3 rounded-xl border p-2.5 text-left text-xs transition-colors',
                        selected
                          ? 'border-[#38765A] bg-[#EBF3EF]/60'
                          : 'border-[#E2DED4] bg-white hover:bg-[#FAF9F6]',
                      ].join(' ')}
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-[#242521] truncate">
                          {item.title}
                        </p>
                        <p className="text-[11px] text-[#5A5C56] truncate">
                          {item.category}
                        </p>
                      </div>
                      <CheckCircle2
                        className={`h-4 w-4 shrink-0 ${
                          selected ? 'text-[#38765A]' : 'text-[#E2DED4]'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {error && (
            <p className="text-xs font-semibold text-[#EF4444]">{error}</p>
          )}

          <div className="pt-2 border-t border-[#E2DED4] flex items-center justify-end gap-2">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" disabled={!isWorker}>
              Submit Quotation (₹0 Fee)
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
