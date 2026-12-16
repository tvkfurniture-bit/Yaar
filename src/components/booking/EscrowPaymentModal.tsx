import React, { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  CreditCard,
  Lock,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { Booking } from '../../types';
import { useMarketplace } from '../../context/MarketplaceContext';
import { calculateUnitEconomics, formatINR } from '../../utils/currency';
import { formatShortDate, formatSlotLabel } from '../../utils/date';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';

interface EscrowPaymentModalProps {
  booking: Booking | null;
  isOpen: boolean;
  onClose: () => void;
}

type PaymentRail = 'UPI' | 'NETBANKING' | 'CARD';

export const EscrowPaymentModal: React.FC<EscrowPaymentModalProps> = ({
  booking,
  isOpen,
  onClose,
}) => {
  const { config, fundBookingEscrow } = useMarketplace();
  const [selectedRail, setSelectedRail] = useState<PaymentRail>('UPI');

  if (!booking) return null;

  const econ = calculateUnitEconomics(booking.amountInr, config.commissionRate);

  const handleFundEscrow = () => {
    fundBookingEscrow(booking.id);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Simulate Escrow Payment"
      subtitle={`Booking #${booking.id.toUpperCase()} · ${booking.workerName}`}
      maxWidth="md"
    >
      <div className="space-y-4">
        {/* Escrow Guarantee Notice */}
        <div className="flex items-start gap-2.5 rounded-xl border border-[#38765A]/25 bg-[#EBF3EF] p-3.5 text-xs text-[#244E3B]">
          <ShieldCheck className="h-4 w-4 shrink-0 mt-0.5 text-[#38765A]" />
          <p className="leading-relaxed">
            <strong>Escrow Protection:</strong> Funds are held safely in
            mock-escrow and released only upon your milestone approval.
          </p>
        </div>

        {/* Locked Scope Summary */}
        <div className="rounded-xl border border-[#E2DED4] bg-[#FAF9F6] p-3.5 text-xs space-y-2">
          <div className="flex items-center justify-between font-bold text-[#242521]">
            <span className="inline-flex items-center gap-1.5">
              <Lock className="h-3.5 w-3.5 text-[#38765A]" />
              Locked Scope Snapshot
            </span>
            <span>{formatShortDate(booking.scheduledDate)}</span>
          </div>
          <p className="font-semibold text-sm text-[#242521]">
            {booking.scopeSnapshot.title}
          </p>
          <p className="text-[#5A5C56]">
            {formatSlotLabel(booking.slotBlock)} · {booking.workMode} (
            {booking.city})
          </p>
          <ul className="space-y-1 pt-1">
            {booking.scopeSnapshot.deliverables.map((item) => (
              <li
                key={item}
                className="flex items-center gap-1.5 text-[#242521]"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-[#38765A] shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Simulated Payment Method */}
        <div>
          <p className="text-xs font-bold uppercase tracking-wide text-[#5A5C56] mb-2">
            Select Simulated Payment Method
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setSelectedRail('UPI')}
              className={[
                'rounded-xl border p-3 text-left text-xs transition-all',
                selectedRail === 'UPI'
                  ? 'border-[#38765A] bg-[#EBF3EF] text-[#244E3B]'
                  : 'border-[#E2DED4] bg-white text-[#5A5C56]',
              ].join(' ')}
            >
              <Smartphone className="h-4 w-4 mb-1 text-[#38765A]" />
              <p className="font-bold text-[#242521]">UPI Instant</p>
              <p className="text-[11px]">GPay / PhonePe</p>
            </button>

            <button
              type="button"
              onClick={() => setSelectedRail('NETBANKING')}
              className={[
                'rounded-xl border p-3 text-left text-xs transition-all',
                selectedRail === 'NETBANKING'
                  ? 'border-[#38765A] bg-[#EBF3EF] text-[#244E3B]'
                  : 'border-[#E2DED4] bg-white text-[#5A5C56]',
              ].join(' ')}
            >
              <Building2 className="h-4 w-4 mb-1 text-[#38765A]" />
              <p className="font-bold text-[#242521]">NetBanking</p>
              <p className="text-[11px]">HDFC / ICICI / SBI</p>
            </button>

            <button
              type="button"
              onClick={() => setSelectedRail('CARD')}
              className={[
                'rounded-xl border p-3 text-left text-xs transition-all',
                selectedRail === 'CARD'
                  ? 'border-[#38765A] bg-[#EBF3EF] text-[#244E3B]'
                  : 'border-[#E2DED4] bg-white text-[#5A5C56]',
              ].join(' ')}
            >
              <CreditCard className="h-4 w-4 mb-1 text-[#38765A]" />
              <p className="font-bold text-[#242521]">RuPay / Visa</p>
              <p className="text-[11px]">Corporate Card</p>
            </button>
          </div>
        </div>

        {/* Unit Economics Breakdown */}
        <div className="rounded-xl border border-[#E2DED4] bg-white p-3.5 text-xs space-y-1.5">
          <div className="flex justify-between text-[#242521]">
            <span>Total Escrow Deposit</span>
            <span className="text-base font-extrabold">
              {formatINR(econ.grossAmount)}
            </span>
          </div>
          <div className="flex justify-between text-[#5A5C56]">
            <span>
              Includes HIREME Protection &amp; Fee ({econ.commissionPercent}%)
            </span>
            <span>{formatINR(econ.platformFee)}</span>
          </div>
          <div className="flex justify-between text-[#38765A] font-semibold">
            <span>Reserved for Worker on Sign-off</span>
            <span>{formatINR(econ.workerNet)}</span>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2DED4]">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleFundEscrow}>
            Hold {formatINR(econ.grossAmount)} in Escrow
          </Button>
        </div>
      </div>
    </Modal>
  );
};
