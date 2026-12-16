import React, { useMemo, useState } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Lock,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Sunrise,
  Sunset,
  X,
} from 'lucide-react';
import { Booking, DayOfWeek, SlotBlockName, WorkMode } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useMarketplace } from '../../context/MarketplaceContext';
import { formatShortDate, formatSlotLabel, getUpcomingDates } from '../../utils/date';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';

interface WorkerCalendarPageProps {
  onNavigate: (path: string) => void;
}

const DAYS: DayOfWeek[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const WorkerCalendarPage: React.FC<WorkerCalendarPageProps> = ({
  onNavigate,
}) => {
  const { currentUser } = useAuth();
  const {
    users,
    bookings,
    toggleWorkerOnline,
    toggleWorkerSlotBlock,
    toggleWorkerBlockedDate,
    setWorkerWorkMode,
  } = useMarketplace();

  // Active worker profile
  const worker = useMemo(() => {
    if (currentUser?.workerProfile) return currentUser;
    return users.find((u) => u.id === 'user-priya') ?? users[0];
  }, [currentUser, users]);

  const profile = worker?.workerProfile;

  // Worker's committed bookings
  const workerBookings = useMemo(
    () => (worker ? bookings.filter((b) => b.workerId === worker.id) : []),
    [bookings, worker]
  );

  const upcomingDates = useMemo(() => getUpcomingDates(14), []);

  if (!worker || !profile) {
    return (
      <Card surface="sand" className="text-center py-12">
        <p className="text-base font-bold text-[#242521]">
          No worker profile active.
        </p>
      </Card>
    );
  }

  const { isOnline, mode, weeklyBlocks, unavailableDates } = profile.availability;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#242521]">
              Intelligent Availability Calendar
            </h1>
            <Badge variant={isOnline ? 'success' : 'neutral'} dot>
              {isOnline ? 'Accepting Instant Bookings' : 'Schedule Paused'}
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-[#5A5C56] mt-0.5">
            Module 05: Configure weekly recurring blocks, work radius, and date overrides to prevent schedule conflicts.
          </p>
        </div>

        <button
          type="button"
          onClick={() => toggleWorkerOnline(worker.id)}
          className={[
            'rounded-xl px-4 py-2 text-xs font-bold transition-all border shrink-0',
            isOnline
              ? 'bg-[#EBF3EF] border-[#38765A] text-[#244E3B] hover:bg-[#d8ebe1]'
              : 'bg-[#F0EDE5] border-[#E2DED4] text-[#242521] hover:bg-[#E2DED4]',
          ].join(' ')}
        >
          {isOnline ? '● Instant Available: ON' : '○ Instant Available: OFF'}
        </button>
      </div>

      {/* Global Mode Switcher Bar */}
      <Card padding="md" className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#5A5C56]">
            Active Operating Track
          </p>
          <p className="text-sm font-semibold text-[#242521]">
            Current Mode: <strong>{mode}</strong> ({worker.city} Zone)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {(['REMOTE', 'ONSITE', 'HYBRID'] as WorkMode[]).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => setWorkerWorkMode(worker.id, m)}
              className={[
                'rounded-lg px-3 py-1.5 text-xs font-bold transition-colors',
                mode === m
                  ? 'bg-[#38765A] text-white shadow-sm'
                  : 'bg-[#F0EDE5] text-[#5A5C56] hover:text-[#242521]',
              ].join(' ')}
            >
              {m === 'REMOTE'
                ? 'Remote Only'
                : m === 'ONSITE'
                  ? 'On-site Only'
                  : 'Hybrid (Both)'}
            </button>
          ))}
        </div>
      </Card>

      {/* Weekly Recurring Time-Block Matrix */}
      <Card className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#E2DED4] pb-3">
          <div>
            <h2 className="text-base font-bold text-[#242521]">
              Weekly Recurring Time Blocks
            </h2>
            <p className="text-xs text-[#5A5C56]">
              Clients booking packaged services can only choose active time slots.
            </p>
          </div>
          <div className="flex items-center gap-3 text-[11px] text-[#5A5C56]">
            <span className="flex items-center gap-1">
              <Sunrise className="h-3.5 w-3.5 text-[#38765A]" /> Morning (9 AM–1 PM)
            </span>
            <span className="flex items-center gap-1">
              <Sun className="h-3.5 w-3.5 text-[#38765A]" /> Afternoon (1 PM–5 PM)
            </span>
            <span className="flex items-center gap-1">
              <Sunset className="h-3.5 w-3.5 text-[#38765A]" /> Evening (5 PM–9 PM)
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-7 gap-2.5">
          {DAYS.map((day) => {
            const block = weeklyBlocks.find((wb) => wb.day === day);
            return (
              <div
                key={day}
                className="rounded-xl border border-[#E2DED4] bg-[#FAF9F6] p-3 space-y-2 flex flex-col justify-between"
              >
                <p className="text-xs font-bold text-[#242521] text-center border-b border-[#E2DED4] pb-1">
                  {day}
                </p>

                <div className="space-y-1.5">
                  {(['morning', 'afternoon', 'evening'] as SlotBlockName[]).map(
                    (slot) => {
                      const active = block ? block[slot] : false;
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() =>
                            toggleWorkerSlotBlock(worker.id, day, slot)
                          }
                          className={[
                            'w-full flex items-center justify-between rounded-lg px-2 py-1.5 text-[11px] font-semibold transition-all',
                            active
                              ? 'bg-[#EBF3EF] text-[#244E3B] border border-[#38765A]/25'
                              : 'bg-white text-[#5A5C56] border border-[#E2DED4] opacity-60',
                          ].join(' ')}
                        >
                          <span className="capitalize">{slot.slice(0, 3)}</span>
                          {active ? (
                            <Check className="h-3 w-3 text-[#38765A]" />
                          ) : (
                            <X className="h-3 w-3 text-[#9CA3AF]" />
                          )}
                        </button>
                      );
                    }
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* 14-Day Upcoming Schedule & Conflict Inspection */}
      <Card className="space-y-4">
        <div className="flex items-center justify-between border-b border-[#E2DED4] pb-3">
          <div>
            <h2 className="text-base font-bold text-[#242521]">
              Upcoming 14-Day Override &amp; Conflict Radar
            </h2>
            <p className="text-xs text-[#5A5C56]">
              Click any date to manually mark it unavailable. Committed client bookings show below.
            </p>
          </div>
          <Badge variant="brand">Automated Conflict Engine</Badge>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-7 gap-2">
          {upcomingDates.map((iso) => {
            const isBlocked = unavailableDates.includes(iso);
            const committedBookingsOnDate = workerBookings.filter(
              (b) =>
                b.scheduledDate === iso &&
                b.state !== 'COMPLETED_PAID' &&
                b.state !== 'RESOLVED'
            );

            return (
              <button
                key={iso}
                type="button"
                onClick={() => toggleWorkerBlockedDate(worker.id, iso)}
                className={[
                  'rounded-xl border p-2.5 text-left transition-all relative flex flex-col justify-between h-24',
                  isBlocked
                    ? 'border-red-200 bg-red-50 text-red-900'
                    : committedBookingsOnDate.length > 0
                      ? 'border-[#38765A] bg-[#EBF3EF] text-[#244E3B]'
                      : 'border-[#E2DED4] bg-white text-[#242521] hover:border-[#38765A]/40',
                ].join(' ')}
              >
                <div>
                  <p className="text-[11px] font-bold">
                    {formatShortDate(iso)}
                  </p>
                  <p className="text-[10px] text-[#5A5C56]">
                    {isBlocked
                      ? 'Unavailable'
                      : committedBookingsOnDate.length > 0
                        ? `${committedBookingsOnDate.length} Booked`
                        : 'Open'}
                  </p>
                </div>

                {committedBookingsOnDate.length > 0 && (
                  <span className="inline-flex items-center gap-1 text-[9px] font-bold text-[#244E3B] bg-white rounded-md px-1 py-0.5 border border-[#38765A]/20">
                    <Lock className="h-2.5 w-2.5" /> Locked
                  </span>
                )}

                {isBlocked && (
                  <span className="text-[9px] font-bold text-red-700">
                    Manual Block
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Committed Engagements List */}
      <section className="space-y-3">
        <h2 className="text-base font-bold text-[#242521]">
          Committed Booking Slots ({workerBookings.length})
        </h2>

        {workerBookings.length === 0 ? (
          <Card surface="sand" className="text-center py-6 text-xs text-[#5A5C56]">
            No locked slots. Your calendar is clear for new customer requests.
          </Card>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {workerBookings.map((b) => (
              <Card key={b.id} padding="sm" className="space-y-1 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#242521] truncate">
                    {b.title}
                  </span>
                  <Badge variant="brand">{b.state.replace('_', ' ')}</Badge>
                </div>
                <p className="text-[#5A5C56]">
                  {formatShortDate(b.scheduledDate)} · {formatSlotLabel(b.slotBlock)}
                </p>
                <p className="text-[#38765A] font-semibold">
                  Client: {b.customerName} ({b.workMode})
                </p>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Worker Charter Safety Guarantee */}
      <Card surface="tint" className="flex items-center gap-3 text-xs text-[#244E3B]">
        <ShieldCheck className="h-5 w-5 text-[#38765A] shrink-0" />
        <div>
          <strong>Conflict Lock Protection:</strong> When a customer books a
          slot or escrow is funded, the HIREME engine automatically marks that
          slot block as committed, ensuring you never receive overlapping client requests.
        </div>
      </Card>
    </div>
  );
};
