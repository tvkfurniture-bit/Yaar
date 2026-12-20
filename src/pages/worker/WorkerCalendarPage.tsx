import React, { useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  Plus,
  X,
} from 'lucide-react';
import { DayOfWeek, SlotBlockName, WorkMode } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useMarketplace } from '../../context/MarketplaceContext';
import { useNotifications } from '../../context/NotificationContext';
import { formatINR } from '../../utils/currency';
import {
  formatShortDate,
  getDayOfWeekFromDate,
  getUpcomingDates,
} from '../../utils/date';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Tabs } from '../../components/common/Tabs';
import { CalendarSyncIllustration } from '../../assets/illustrations/HiremeIllustrations';

interface WorkerCalendarPageProps {
  onNavigate: (path: string) => void;
}

type CalendarViewMode = 'AVAILABILITY' | 'CALENDAR';

const ORDERED_DAYS: Array<{ key: DayOfWeek; full: string }> = [
  { key: 'Sun', full: 'Sunday' },
  { key: 'Mon', full: 'Monday' },
  { key: 'Tue', full: 'Tuesday' },
  { key: 'Wed', full: 'Wednesday' },
  { key: 'Thu', full: 'Thursday' },
  { key: 'Fri', full: 'Friday' },
  { key: 'Sat', full: 'Saturday' },
];

const SLOT_DISPLAY: Array<{
  key: SlotBlockName;
  range: string;
  startHour: string;
}> = [
  { key: 'morning', range: '9:00 AM - 1:00 PM', startHour: '9 AM' },
  { key: 'afternoon', range: '1:00 PM - 5:00 PM', startHour: '1 PM' },
  { key: 'evening', range: '5:00 PM - 9:00 PM', startHour: '5 PM' },
];

const TIMELINE_HOURS = [
  '7 AM',
  '8 AM',
  '9 AM',
  '11 AM',
  '1 PM',
  '3 PM',
  '5 PM',
  '7 PM',
];

export const WorkerCalendarPage: React.FC<WorkerCalendarPageProps> = ({
  onNavigate: _onNavigate,
}) => {
  const { currentUser } = useAuth();
  const { notify } = useNotifications();
  const {
    users,
    bookings,
    toggleWorkerOnline,
    toggleWorkerSlotBlock,
    toggleWorkerBlockedDate,
    setWorkerWorkMode,
  } = useMarketplace();

  const worker = useMemo(() => {
    if (currentUser?.workerProfile) return currentUser;
    return users.find((u) => u.id === 'user-priya') ?? users[0];
  }, [currentUser, users]);

  const profile = worker?.workerProfile;

  const [viewMode, setViewMode] = useState<CalendarViewMode>('AVAILABILITY');
  const upcomingDates = useMemo(() => getUpcomingDates(14), []);
  const [dayOffset, setDayOffset] = useState(0);
  const visibleWeekDates = upcomingDates.slice(dayOffset, dayOffset + 7);
  const [selectedDate, setSelectedDate] = useState<string>(
    upcomingDates[0] ?? '2025-05-13'
  );

  const workerBookings = useMemo(
    () => (worker ? bookings.filter((b) => b.workerId === worker.id) : []),
    [bookings, worker]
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

  const { isOnline, mode, weeklyBlocks, unavailableDates } =
    profile.availability;

  const selectedDateBookings = workerBookings.filter(
    (b) => b.scheduledDate === selectedDate
  );
  const isSelectedDateBlocked = unavailableDates.includes(selectedDate);

  const toggleWholeDay = (day: DayOfWeek, currentlyAnyActive: boolean) => {
    const block = weeklyBlocks.find((wb) => wb.day === day);
    if (!block) return;
    if (currentlyAnyActive) {
      if (block.morning) toggleWorkerSlotBlock(worker.id, day, 'morning');
      if (block.afternoon) toggleWorkerSlotBlock(worker.id, day, 'afternoon');
      if (block.evening) toggleWorkerSlotBlock(worker.id, day, 'evening');
    } else {
      toggleWorkerSlotBlock(worker.id, day, 'morning');
      toggleWorkerSlotBlock(worker.id, day, 'afternoon');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Minimalist Top Header with Illustration */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <CalendarSyncIllustration className="w-16 h-16 shrink-0" />
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#242521]">
              {viewMode === 'AVAILABILITY' ? 'Availability' : 'Calendar'}
            </h1>
            <p className="text-sm text-[#5A5C56]">
              Set your free-time slots so clients only book when you are free.
            </p>
          </div>
        </div>

        <Tabs<CalendarViewMode>
          activeTab={viewMode}
          onChange={setViewMode}
          tabs={[
            {
              id: 'AVAILABILITY',
              label: 'Availability',
              icon: <Clock className="h-4 w-4" />,
            },
            {
              id: 'CALENDAR',
              label: 'Calendar',
              count: workerBookings.length,
              icon: <CalendarIcon className="h-4 w-4" />,
            },
          ]}
        />
      </div>

      {/* SCREEN 2: AVAILABILITY */}
      {viewMode === 'AVAILABILITY' && (
        <div className="space-y-5">
          {/* "I'm Available" Master Toggle Card */}
          <Card className="flex items-center justify-between gap-4 bg-[#EBF3EF]/70 border-[#38765A]/20">
            <div>
              <h2 className="text-lg font-extrabold text-[#242521]">
                I&apos;m Available
              </h2>
              <p className="text-sm text-[#5A5C56] mt-0.5">
                {isOnline
                  ? 'Clients can discover and book your open free-time slots.'
                  : 'Once turned off, you will be hidden from instant bookings.'}
              </p>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={isOnline}
              onClick={() => toggleWorkerOnline(worker.id)}
              className={[
                'relative inline-flex h-8 w-14 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200',
                isOnline ? 'bg-[#38765A]' : 'bg-[#D1CDC2]',
              ].join(' ')}
            >
              <span
                className={[
                  'pointer-events-none inline-block h-7 w-7 transform rounded-full bg-white shadow transition duration-200',
                  isOnline ? 'translate-x-6' : 'translate-x-0',
                ].join(' ')}
              />
            </button>
          </Card>

          {/* Work Mode Pills */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-bold text-[#242521]">
              How do you want to work?
            </span>
            <div className="flex flex-wrap gap-2">
              {(['REMOTE', 'ONSITE', 'HYBRID'] as WorkMode[]).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setWorkerWorkMode(worker.id, m)}
                  className={[
                    'rounded-full px-4 py-1.5 text-sm font-bold transition-colors',
                    mode === m
                      ? 'bg-[#38765A] text-white'
                      : 'bg-white border border-[#E2DED4] text-[#5A5C56]',
                  ].join(' ')}
                >
                  {m === 'REMOTE'
                    ? 'Remote Only'
                    : m === 'ONSITE'
                      ? `On-site (${worker.city})`
                      : 'Hybrid (Both)'}
                </button>
              ))}
            </div>
          </div>

          {/* Screen 2 Booking Slots List */}
          <Card padding="md" className="space-y-3">
            <div>
              <h2 className="text-lg font-extrabold text-[#242521]">
                Booking Slots
              </h2>
              <p className="text-sm text-[#5A5C56]">
                Toggle days and free-time periods when clients can request you.
              </p>
            </div>

            <div className="divide-y divide-[#E2DED4]">
              {ORDERED_DAYS.map(({ key, full }) => {
                const block = weeklyBlocks.find((wb) => wb.day === key);
                const activeSlots = SLOT_DISPLAY.filter((s) =>
                  block ? block[s.key] : false
                );
                const inactiveSlots = SLOT_DISPLAY.filter((s) =>
                  block ? !block[s.key] : true
                );
                const anyActive = activeSlots.length > 0;

                return (
                  <div
                    key={key}
                    className={[
                      'py-3.5 px-2 sm:px-3 rounded-xl flex flex-col sm:flex-row sm:items-start justify-between gap-3 transition-colors',
                      anyActive ? 'bg-[#FAF9F6]' : 'bg-white',
                    ].join(' ')}
                  >
                    <div className="flex items-center gap-3 min-w-[140px]">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={anyActive}
                        onClick={() => toggleWholeDay(key, anyActive)}
                        className={[
                          'relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors',
                          anyActive ? 'bg-[#38765A]' : 'bg-[#D1CDC2]',
                        ].join(' ')}
                      >
                        <span
                          className={[
                            'inline-block h-5 w-5 transform rounded-full bg-white shadow transition',
                            anyActive ? 'translate-x-5' : 'translate-x-0',
                          ].join(' ')}
                        />
                      </button>
                      <span className="text-base font-bold text-[#242521]">
                        {full}
                      </span>
                    </div>

                    <div className="flex-1 flex flex-wrap items-center gap-2 sm:justify-end">
                      {!anyActive ? (
                        <button
                          type="button"
                          onClick={() => toggleWholeDay(key, false)}
                          className="rounded-full border border-[#E2DED4] bg-white px-4 py-1.5 text-sm font-medium text-[#5A5C56] hover:border-[#38765A]"
                        >
                          Unavailable · + Add slot
                        </button>
                      ) : (
                        <>
                          {activeSlots.map((slot) => (
                            <span
                              key={slot.key}
                              className="inline-flex items-center gap-2 rounded-full bg-white border border-[#38765A]/30 px-3.5 py-1.5 text-sm font-semibold text-[#242521]"
                            >
                              <span>{slot.range}</span>
                              <button
                                type="button"
                                aria-label={`Remove ${slot.range}`}
                                onClick={() =>
                                  toggleWorkerSlotBlock(worker.id, key, slot.key)
                                }
                                className="rounded-full bg-[#F0EDE5] p-0.5 text-[#5A5C56] hover:text-[#EF4444]"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            </span>
                          ))}

                          {inactiveSlots.length > 0 && (
                            <button
                              type="button"
                              onClick={() =>
                                toggleWorkerSlotBlock(
                                  worker.id,
                                  key,
                                  inactiveSlots[0].key
                                )
                              }
                              className="inline-flex items-center gap-1 rounded-full border border-dashed border-[#38765A] px-3 py-1.5 text-xs font-bold text-[#38765A] hover:bg-[#EBF3EF]"
                            >
                              <Plus className="h-3.5 w-3.5" /> Add more
                            </button>
                          )}
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="pt-3">
              <Button
                fullWidth
                pill
                size="lg"
                onClick={() =>
                  notify(
                    'Availability Saved',
                    'Your weekly free-time slots are synced with all client booking calendars.'
                  )
                }
              >
                Save
              </Button>
            </div>
          </Card>
        </div>
      )}

      {/* SCREEN 3: CALENDAR TIMELINE VIEW */}
      {viewMode === 'CALENDAR' && (
        <Card padding="lg" className="space-y-6">
          {/* Month / Week Strip Header */}
          <div className="flex items-center justify-between">
            <button
              type="button"
              disabled={dayOffset === 0}
              onClick={() => setDayOffset((prev) => Math.max(0, prev - 7))}
              aria-label="Previous week"
              className="h-9 w-9 rounded-full border border-[#E2DED4] flex items-center justify-center text-[#242521] disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <h2 className="text-lg font-extrabold text-[#242521]">
              {formatShortDate(visibleWeekDates[0] ?? selectedDate)}
            </h2>

            <button
              type="button"
              disabled={dayOffset + 7 >= upcomingDates.length}
              onClick={() => setDayOffset((prev) => prev + 7)}
              aria-label="Next week"
              className="h-9 w-9 rounded-full border border-[#E2DED4] flex items-center justify-center text-[#242521] disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          {/* 7-Day Horizontal Date Strip */}
          <div className="grid grid-cols-7 gap-2">
            {visibleWeekDates.map((iso) => {
              const dayShort = getDayOfWeekFromDate(iso).toUpperCase();
              const dayNum = iso.slice(8, 10);
              const isSelected = iso === selectedDate;
              const isBlocked = unavailableDates.includes(iso);
              const hasBooking = workerBookings.some(
                (b) => b.scheduledDate === iso
              );

              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => setSelectedDate(iso)}
                  className={[
                    'rounded-2xl py-2.5 px-1 flex flex-col items-center gap-1 transition-all border',
                    isSelected
                      ? 'bg-[#38765A] border-[#38765A] text-white shadow-sm'
                      : isBlocked
                        ? 'bg-red-50 border-red-200 text-red-700'
                        : 'bg-[#FAF9F6] border-[#E2DED4] text-[#242521] hover:border-[#38765A]',
                  ].join(' ')}
                >
                  <span className="text-[11px] font-bold opacity-80">
                    {dayShort}
                  </span>
                  <span className="text-base font-extrabold">{dayNum}</span>
                  {hasBooking && (
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isSelected ? 'bg-white' : 'bg-[#38765A]'
                      }`}
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Selected Day Summary Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E2DED4]">
            <div className="flex items-center gap-3">
              <h3 className="text-xl font-extrabold text-[#242521]">
                {formatShortDate(selectedDate)}
              </h3>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[#38765A]/30 bg-[#EBF3EF] px-3 py-1 text-xs font-bold text-[#244E3B]">
                <span className="h-2 w-2 rounded-full bg-[#10B981]" />
                {selectedDateBookings.length} Booking
                {selectedDateBookings.length === 1 ? '' : 's'}
              </span>
            </div>

            <Button
              size="sm"
              pill
              variant={isSelectedDateBlocked ? 'secondary' : 'outline'}
              onClick={() => toggleWorkerBlockedDate(worker.id, selectedDate)}
            >
              {isSelectedDateBlocked
                ? 'Unblock This Date'
                : 'Mark Date Unavailable'}
            </Button>
          </div>

          {/* Hourly Timeline Schedule */}
          <div className="space-y-3">
            {TIMELINE_HOURS.map((hourLabel) => {
              const slotMatch = SLOT_DISPLAY.find(
                (s) => s.startHour === hourLabel
              );
              const bookingInSlot = slotMatch
                ? selectedDateBookings.find(
                    (b) => b.slotBlock === slotMatch.key
                  )
                : undefined;

              return (
                <div key={hourLabel} className="flex items-stretch gap-3">
                  <div className="w-14 shrink-0 text-xs font-bold text-[#5A5C56] pt-2">
                    {hourLabel}
                  </div>

                  {bookingInSlot ? (
                    <div className="flex-1 rounded-2xl border border-[#F59E0B]/40 bg-amber-50 p-4 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-base font-extrabold text-[#242521]">
                          {bookingInSlot.customerName}
                        </p>
                        <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-[#38765A]">
                          {bookingInSlot.state.replace(/_/g, ' ')}
                        </span>
                      </div>
                      <p className="text-sm text-[#5A5C56]">
                        {bookingInSlot.title} · {slotMatch?.range}
                      </p>
                      <p className="text-sm font-extrabold text-[#242521] pt-1">
                        Total Earnings:{' '}
                        {formatINR(Math.round(bookingInSlot.amountInr * 0.9))}
                      </p>
                    </div>
                  ) : (
                    <div className="flex-1 rounded-2xl bg-[#FAF9F6] border border-[#E2DED4]/60 min-h-[44px]" />
                  )}
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
};
