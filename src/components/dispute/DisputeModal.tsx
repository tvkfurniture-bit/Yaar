import React, { useState } from 'react';
import { AlertTriangle, ShieldAlert } from 'lucide-react';
import { Booking, DisputeReason } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useMarketplace } from '../../context/MarketplaceContext';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';

interface DisputeModalProps {
  booking: Booking | null;
  isOpen: boolean;
  onClose: () => void;
}

const DISPUTE_REASONS: DisputeReason[] = [
  'Incomplete Work',
  'Scope Disagreement',
  'No-show',
  'Quality Mismatch',
];

export const DisputeModal: React.FC<DisputeModalProps> = ({
  booking,
  isOpen,
  onClose,
}) => {
  const { currentUser } = useAuth();
  const { raiseDispute } = useMarketplace();

  const [reason, setReason] = useState<DisputeReason>('Incomplete Work');
  const [description, setDescription] = useState<string>('');
  const [evidenceNote, setEvidenceNote] = useState<string>('');
  const [error, setError] = useState<string>('');

  if (!booking) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (description.trim().length < 15) {
      setError(
        'Please provide at least 15 characters describing the issue against the locked scope.'
      );
      return;
    }

    raiseDispute({
      bookingId: booking.id,
      raisedByUserId: currentUser?.id ?? booking.customerId,
      raisedByName: currentUser?.name ?? booking.customerName,
      reason,
      description: description.trim(),
      evidenceNote:
        evidenceNote.trim() || 'Booking scope snapshot & chat log attached.',
    });

    setDescription('');
    setEvidenceNote('');
    setError('');
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Raise Booking Dispute"
      subtitle={`Booking: ${booking.title}`}
      maxWidth="md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
          <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5 text-[#F59E0B]" />
          <p>
            Raising a dispute freezes simulated escrow settlement until HIREME
            Admin Arbitration reviews the locked scope snapshot and evidence.
          </p>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wide text-[#5A5C56] mb-1.5">
            Dispute Reason
          </label>
          <select
            value={reason}
            onChange={(e) => setReason(e.target.value as DisputeReason)}
            className="w-full rounded-lg border border-[#E2DED4] bg-white px-3 py-2 text-sm text-[#242521] focus:border-[#38765A] focus:outline-none"
          >
            {DISPUTE_REASONS.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wide text-[#5A5C56] mb-1.5">
            What Happened?
          </label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the discrepancy relative to the agreed deliverables..."
            className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm text-[#242521] focus:border-[#38765A] focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-bold uppercase tracking-wide text-[#5A5C56] mb-1.5">
            Evidence / Screenshot Note
          </label>
          <input
            type="text"
            value={evidenceNote}
            onChange={(e) => setEvidenceNote(e.target.value)}
            placeholder="e.g. Attached timestamped screenshot or file diff"
            className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm text-[#242521] focus:border-[#38765A] focus:outline-none"
          />
        </div>

        {error && (
          <p className="flex items-center gap-1.5 text-xs font-semibold text-[#EF4444]">
            <AlertTriangle className="h-3.5 w-3.5" />
            {error}
          </p>
        )}

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2DED4]">
          <Button type="button" variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="danger">
            Freeze Escrow &amp; Submit Dispute
          </Button>
        </div>
      </form>
    </Modal>
  );
};
