import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  CheckCircle2,
  Lock,
  MapPin,
} from 'lucide-react';
import { Booking, ServicePackage, SlotBlockName } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useMarketplace } from '../../context/MarketplaceContext';
import { calculateUnitEconomics, formatINR } from '../../utils/currency';
import {
  checkWorkerSlotConflict,
  formatShortDate,
  formatSlotLabel,
  getUpcomingDates,
} from '../../utils/date';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';

interface BookingModalProps {
  service: ServicePackage | null;
  isOpen: boolean;
  onClose: () => void;
  onBookingCreated: (booking: Booking) => void;
}

const SLOTS: SlotBlockName[] = ['morning', 'afternoon', 'evening'];

export const BookingModal: React.FC<BookingModalProps> = ({
  service,
  isOpen,
  onClose,
  onBookingCreated,
}) => {
  const { currentUser, switchPersona } = useAuth();
  const { users, bookings, config, createDirectServiceBooking } =
    useMarketplace();

  const upcomingDates = useMemo(() => getUpcomingDates(7), []);
  const [selectedDate, setSelectedDate] = useState<string>(
    upcomingDates[1] ?? upcomingDates[0]
  );
  const [selectedSlot, setSelectedSlot] = useState<SlotBlockName>('morning');
  const [areaNote, setAreaNote] = useState<string>('');

  if (!service) return null;

  const worker = users.find((u) => u.id === service.workerId);
  const conflict = checkWorkerSlotConflict({
    worker,
    bookings,
    scheduledDate: selectedDate,
    slotBlock: selectedSlot,
  });

  const econ = calculateUnitEconomics(service.priceInr, config.commissionRate);
  const canBookAsCustomer =
    currentUser !== null &&
    (currentUser.role === 'CUSTOMER' || currentUser.role === 'BUSINESS');

  const handleConfirm = () => {
    if (!canBookAsCustomer || !currentUser || conflict.hasConflict) return;
    const created = createDirectServiceBooking({
      service,
      customer: currentUser,
      scheduledDate: selectedDate,
      slotBlock: selectedSlot,
      areaLabel: areaNote.trim() || undefined,
    });
    if (created) {
      onClose();
      onBookingCreated(created);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Book Service & Lock Scope"
      subtitle={`Direct booking with ${service.workerName}`}
      maxWidth="lg"
    >
      <div className="space-y-5">
        {/* Service Summary */}
        <div className="rounded-xl border border-[#E2DED4] bg-[#FAF9F6] p-4">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#38765A]">
                {service.categoryName} · {service.workMode}
              </p>
              <h3 className="text-base font-bold text-[#242521] mt-0.5">
                {service.title}
              </h3>
            </div>
            <div className="text-right">
              <p className="text-lg font-extrabold text-[#242521]">
                {formatINR(service.priceInr)}
              </p>
              <p className="text-[11px] text-[#5A5C56]">
                Turnaround: {service.turnaroundLabel}
              </p>
            </div>
          </div>

          <ul className="mt-3 space-y-1.5 border-t border-[#E2DED4] pt-3">
            {service.deliverables.map((d) => (
              <li
                key={d}
                className="flex items-center gap-2 text-xs text-[#242521]"
              >
                <CheckCircle2 className="h-3.5 w-3.5 text-[#38765A] shrink-0" />
                <span>{d}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Date Picker */}
        <div>
          <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#5A5C56] mb-2">
            <Calendar className="h-3.5 w-3.5 text-[#38765A]" />
            Select Preferred Date
          </label>
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {upcomingDates.map((iso) => {
              const active = selectedDate === iso;
              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => setSelectedDate(iso)}
                  className={[
                    'rounded-xl border px-3 py-2 text-xs font-semibold whitespace-nowrap transition-colors',
                    active
                      ? 'border-[#38765A] bg-[#EBF3EF] text-[#244E3B]'
                      : 'border-[#E2DED4] bg-white text-[#5A5C56] hover:border-[#38765A]/50',
                  ].join(' ')}
                >
                  {formatShortDate(iso)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Slot Block Picker */}
        <div>
          <label className="block text-xs font-bold uppercase tracking-wide text-[#5A5C56] mb-2">
            Select Time Block
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {SLOTS.map((slot) => {
              const slotCheck = checkWorkerSlotConflict({
                worker,
                bookings,
                scheduledDate: selectedDate,
                slotBlock: slot,
              });
              const active = selectedSlot === slot;
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setSelectedSlot(slot)}
                  className={[
                    'rounded-xl border p-2.5 text-left transition-all',
                    active
                      ? 'border-[#38765A] bg-[#EBF3EF]'
                      : 'border-[#E2DED4] bg-white hover:bg-[#FAF9F6]',
                  ].join(' ')}
                >
                  <p className="text-xs font-bold text-[#242521] capitalize">
                    {slot}
                  </p>
                  <p className="text-[11px] text-[#5A5C56]">
                    {formatSlotLabel(slot).split('(')[1]?.replace(')', '')}
                  </p>
                  {slotCheck.hasConflict && (
                    <span className="mt-1 inline-block text-[10px] font-semibold text-[#EF4444]">
                      Slot Conflict
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Conflict Alert */}
        {conflict.hasConflict && (
          <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Schedule Conflict Detected</p>
              <p>{conflict.reason}</p>
            </div>
          </div>
        )}

        {/* Privacy-Guarded Area for Physical Jobs */}
        {service.workMode !== 'REMOTE' && (
          <div>
            <label className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#5A5C56] mb-1.5">
              <MapPin className="h-3.5 w-3.5 text-[#38765A]" />
              Neighborhood / Area ({service.city})
            </label>
            <input
              type="text"
              value={areaNote}
              onChange={(e) => setAreaNote(e.target.value)}
              placeholder={`e.g. Salt Lake Sector V, ${service.city}`}
              className="w-full rounded-lg border border-[#E2DED4] bg-white px-3 py-2 text-sm text-[#242521] focus:border-[#38765A] focus:outline-none"
            />
            <p className="mt-1 text-[11px] text-[#5A5C56]">
              Privacy Guard: Exact street address is shared only after escrow is
              funded.
            </p>
          </div>
        )}

        {/* Scope Lock & Unit Economics */}
        <div className="rounded-xl border border-[#E2DED4] bg-[#F0EDE5]/60 p-3.5 space-y-1.5 text-xs">
          <div className="flex items-center gap-1.5 font-bold text-[#242521] mb-1">
            <Lock className="h-3.5 w-3.5 text-[#38765A]" />
            Immutable Scope &amp; Transparent Fee Breakdown
          </div>
          <div className="flex justify-between text-[#5A5C56]">
            <span>Escrow Total (Customer Pays)</span>
            <span className="font-bold text-[#242521]">
              {formatINR(econ.grossAmount)}
            </span>
          </div>
          <div className="flex justify-between text-[#5A5C56]">
            <span>HIREME Platform Fee ({econ.commissionPercent}%)</span>
            <span>{formatINR(econ.platformFee)}</span>
          </div>
          <div className="flex justify-between text-[#38765A] font-semibold">
            <span>Worker Net Settlement</span>
            <span>{formatINR(econ.workerNet)}</span>
          </div>
        </div>

        {/* Auth Check Banner */}
        {!canBookAsCustomer && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-amber-900">
            <span>
              Switch to a Customer or Business persona to place a booking.
            </span>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => switchPersona('customer-rahul')}
            >
              Switch to Rahul Sen (Customer)
            </Button>
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#E2DED4]">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button
            disabled={!canBookAsCustomer || conflict.hasConflict}
            onClick={handleConfirm}
          >
            Lock Scope &amp; Proceed to Escrow
          </Button>
        </div>
      </div>
    </Modal>
  );
};
