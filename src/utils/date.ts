import { Booking, DayOfWeek, SlotBlockName, User } from '../types';

export interface ConflictCheckResult {
  hasConflict: boolean;
  reason?: string;
}

const SLOT_LABELS: Record<SlotBlockName, string> = {
  morning: 'Morning (9:00 AM – 1:00 PM)',
  afternoon: 'Afternoon (1:00 PM – 5:00 PM)',
  evening: 'Evening (5:00 PM – 9:00 PM)',
};

const DAY_INDEX_MAP: Record<number, DayOfWeek> = {
  0: 'Sun',
  1: 'Mon',
  2: 'Tue',
  3: 'Wed',
  4: 'Thu',
  5: 'Fri',
  6: 'Sat',
};

export function formatShortDate(isoOrDate: string): string {
  const parsed = new Date(isoOrDate);
  if (Number.isNaN(parsed.getTime())) return isoOrDate;
  return parsed.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatSlotLabel(slot: SlotBlockName): string {
  return SLOT_LABELS[slot];
}

export function getDayOfWeekFromDate(isoDate: string): DayOfWeek {
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return 'Mon';
  return DAY_INDEX_MAP[parsed.getDay()] ?? 'Mon';
}

/**
 * Checks whether a worker has a scheduling conflict for a specific date and slot block
 * based on active bookings, manually blocked dates, and recurring weekly availability.
 */
export function checkWorkerSlotConflict(params: {
  worker: User | undefined;
  bookings: Booking[];
  scheduledDate: string;
  slotBlock: SlotBlockName;
}): ConflictCheckResult {
  const { worker, bookings, scheduledDate, slotBlock } = params;

  const existingBooking = bookings.find(
    (b) =>
      worker &&
      b.workerId === worker.id &&
      b.scheduledDate === scheduledDate &&
      b.slotBlock === slotBlock &&
      b.state !== 'COMPLETED_PAID' &&
      b.state !== 'RESOLVED'
  );

  if (existingBooking) {
    return {
      hasConflict: true,
      reason: `Already booked for "${existingBooking.title}" (${existingBooking.state.replace(/_/g, ' ')}).`,
    };
  }

  if (worker?.workerProfile) {
    const { unavailableDates, weeklyBlocks } = worker.workerProfile.availability;

    if (unavailableDates.includes(scheduledDate)) {
      return {
        hasConflict: true,
        reason: 'Worker has marked this date as unavailable.',
      };
    }

    const dayName = getDayOfWeekFromDate(scheduledDate);
    const dayBlock = weeklyBlocks.find((wb) => wb.day === dayName);
    if (dayBlock && !dayBlock[slotBlock]) {
      return {
        hasConflict: true,
        reason: `Worker's recurring ${dayName} ${slotBlock} slot is disabled.`,
      };
    }
  }

  return { hasConflict: false };
}

/**
 * Generates an array of upcoming ISO date strings (YYYY-MM-DD) starting from today.
 */
export function getUpcomingDates(days = 7): string[] {
  const result: string[] = [];
  const base = new Date();
  for (let i = 0; i < days; i += 1) {
    const next = new Date(base);
    next.setDate(base.getDate() + i);
    result.push(next.toISOString().slice(0, 10));
  }
  return result;
}
