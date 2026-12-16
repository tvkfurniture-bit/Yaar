import React, { useState } from 'react';
import { AlertTriangle, FileCheck2, Star } from 'lucide-react';
import { Booking } from '../../types';
import { useMarketplace } from '../../context/MarketplaceContext';
import { calculateUnitEconomics, formatINR } from '../../utils/currency';
import { formatShortDate } from '../../utils/date';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';

interface MilestoneSignOffProps {
  booking: Booking | null;
  isOpen: boolean;
  onClose: () => void;
  onRaiseDispute: (booking: Booking) => void;
}

export const MilestoneSignOff: React.FC<MilestoneSignOffProps> = ({
  booking,
  isOpen,
  onClose,
  onRaiseDispute,
}) => {
  const { config, approveAndReleasePayment } = useMarketplace();

  const [rating, setRating] = useState<number>(5);
  const [communicationScore, setCommunicationScore] = useState<number>(5);
  const [punctualityScore, setPunctualityScore] = useState<number>(5);
  const [qualityScore, setQualityScore] = useState<number>(5);
  const [comment, setComment] = useState<string>(
    'Deliverable matches locked scope cleanly and was completed on time.'
  );

  if (!booking) return null;

  const econ = calculateUnitEconomics(booking.amountInr, config.commissionRate);

  const handleRelease = (e: React.FormEvent) => {
    e.preventDefault();
    approveAndReleasePayment(booking.id, {
      rating,
      communicationScore,
      punctualityScore,
      qualityScore,
      comment:
        comment.trim() ||
        'Verified milestone completion approved on HIREME.',
    });
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Review Deliverable & Release Escrow"
      subtitle={`${booking.title} · Worker: ${booking.workerName}`}
      maxWidth="lg"
    >
      <form onSubmit={handleRelease} className="space-y-4">
        {/* Deliverable Card */}
        <div className="rounded-xl border border-[#38765A]/25 bg-[#EBF3EF]/60 p-4 space-y-2">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#244E3B]">
              <FileCheck2 className="h-4 w-4 text-[#38765A]" />
              Submitted Deliverable
            </span>
            {booking.deliverable && (
              <span className="text-[11px] text-[#5A5C56]">
                {formatShortDate(booking.deliverable.submittedAt)}
              </span>
            )}
          </div>
          {booking.deliverable ? (
            <>
              <div className="rounded-lg bg-white border border-[#E2DED4] px-3 py-2 text-xs font-semibold text-[#242521]">
                Attachment: {booking.deliverable.fileName}
              </div>
              <p className="text-xs text-[#242521] leading-relaxed">
                {booking.deliverable.note}
              </p>
            </>
          ) : (
            <p className="text-xs text-[#5A5C56]">
              Worker marked milestone complete.
            </p>
          )}
        </div>

        {/* Escrow Settlement Summary */}
        <div className="rounded-xl border border-[#E2DED4] bg-[#FAF9F6] p-3.5 text-xs flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="font-bold text-[#242521]">
              Release {formatINR(econ.grossAmount)} from Escrow
            </p>
            <p className="text-[#5A5C56]">
              Worker receives {formatINR(econ.workerNet)} net (after{' '}
              {econ.commissionPercent}% platform fee)
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            leftIcon={<AlertTriangle className="h-3.5 w-3.5 text-[#EF4444]" />}
            onClick={() => {
              onClose();
              onRaiseDispute(booking);
            }}
          >
            Raise Dispute
          </Button>
        </div>

        {/* Multi-metric Rating */}
        <div className="space-y-3">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-[#5A5C56] mb-1.5">
              Overall Star Rating
            </label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  className="p-1 rounded-lg hover:bg-[#F0EDE5]"
                  aria-label={`Rate ${star} stars`}
                >
                  <Star
                    className={`h-6 w-6 ${
                      star <= rating
                        ? 'fill-[#F59E0B] text-[#F59E0B]'
                        : 'text-[#E2DED4]'
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 text-sm font-bold text-[#242521]">
                {rating}.0 / 5.0
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {[
              {
                label: 'Communication',
                value: communicationScore,
                setter: setCommunicationScore,
              },
              {
                label: 'Punctuality',
                value: punctualityScore,
                setter: setPunctualityScore,
              },
              {
                label: 'Work Quality',
                value: qualityScore,
                setter: setQualityScore,
              },
            ].map((metric) => (
              <div
                key={metric.label}
                className="rounded-xl border border-[#E2DED4] p-2.5 bg-white"
              >
                <label className="block text-[11px] font-semibold text-[#5A5C56] mb-1">
                  {metric.label}
                </label>
                <select
                  value={metric.value}
                  onChange={(e) => metric.setter(Number(e.target.value))}
                  className="w-full rounded-md border border-[#E2DED4] bg-[#FAF9F6] px-2 py-1 text-xs font-semibold text-[#242521]"
                >
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} / 5
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wide text-[#5A5C56] mb-1">
              Verified Client Review
            </label>
            <textarea
              rows={3}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share feedback on communication, accuracy, and turnaround..."
              className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm text-[#242521] focus:border-[#38765A] focus:outline-none"
            />
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2DED4]">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit">
            Approve &amp; Release {formatINR(econ.workerNet)}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
