import React, { useMemo, useState } from 'react';
import {
  CalendarCheck,
  ChevronRight,
  Clock,
  Flame,
  Plus,
  Settings,
  Star,
  UploadCloud,
} from 'lucide-react';
import { Booking } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useMarketplace } from '../../context/MarketplaceContext';
import { formatINR } from '../../utils/currency';
import { formatShortDate } from '../../utils/date';
import { Avatar } from '../../components/common/Avatar';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Modal } from '../../components/common/Modal';
import { OpenSkillIllustration } from '../../assets/illustrations/HiremeIllustrations';

interface WorkerDashboardPageProps {
  onNavigate: (path: string) => void;
}

export const WorkerDashboardPage: React.FC<WorkerDashboardPageProps> = ({
  onNavigate,
}) => {
  const { currentUser } = useAuth();
  const {
    users,
    bookings,
    ledger,
    toggleWorkerOnline,
    updateWorkerProfile,
    startBookingWork,
    submitBookingDeliverable,
  } = useMarketplace();

  const worker = useMemo(() => {
    if (currentUser?.workerProfile) return currentUser;
    return users.find((u) => u.id === 'user-priya') ?? users[0];
  }, [currentUser, users]);

  const profile = worker?.workerProfile;

  const [weeklyGoalInr, setWeeklyGoalInr] = useState<number>(3000);
  const [goalModalOpen, setGoalModalOpen] = useState(false);
  const [newSkillText, setNewSkillText] = useState('');
  const [activeDeliverableBooking, setActiveDeliverableBooking] =
    useState<Booking | null>(null);
  const [deliverableNote, setDeliverableNote] = useState('');
  const [deliverableFile, setDeliverableFile] = useState('');

  const workerBookings = useMemo(
    () => (worker ? bookings.filter((b) => b.workerId === worker.id) : []),
    [bookings, worker]
  );

  const workerLedger = useMemo(
    () => (worker ? ledger.filter((l) => l.workerId === worker.id) : []),
    [ledger, worker]
  );

  const earnedInr = useMemo(
    () => workerLedger.reduce((sum, item) => sum + item.workerNetInr, 0),
    [workerLedger]
  );

  if (!worker || !profile) {
    return (
      <Card surface="sand" className="text-center py-12 space-y-4">
        <p className="text-lg font-bold text-[#242521]">
          No worker profile active.
        </p>
        <Button onClick={() => onNavigate('/onboarding/worker')}>
          Start Earning Today
        </Button>
      </Card>
    );
  }

  const isOnline = profile.availability.isOnline;
  const firstName = worker.name.split(' ')[0];
  const progressPct = Math.min(
    100,
    Math.round((earnedInr / Math.max(500, weeklyGoalInr)) * 100)
  );
  const ringRadius = 26;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset =
    ringCircumference - (progressPct / 100) * ringCircumference;

  const nextUpcomingBooking =
    workerBookings.find(
      (b) =>
        b.state === 'IN_PROGRESS' ||
        b.state === 'ESCROW_FUNDED' ||
        b.state === 'ACCEPTED'
    ) ?? workerBookings[0];

  const handleAddAnySkill = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newSkillText.trim();
    if (!clean) return;
    if (!profile.skills.includes(clean)) {
      updateWorkerProfile(worker.id, {
        skills: [...profile.skills, clean],
      });
    }
    setNewSkillText('');
  };

  const handleSubmitDeliverable = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDeliverableBooking) return;
    submitBookingDeliverable(
      activeDeliverableBooking.id,
      deliverableNote.trim() || 'Milestone completed.',
      deliverableFile.trim() || 'deliverable.pdf'
    );
    setActiveDeliverableBooking(null);
    setDeliverableNote('');
    setDeliverableFile('');
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Screen 1 Header: Avatar + Tier + Settings + Instant Availability */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <Avatar
            src={worker.avatarUrl}
            name={worker.name}
            size="lg"
            isOnline={isOnline}
          />
          <div>
            <p className="text-lg font-extrabold text-[#242521]">
              {worker.name}
            </p>
            <p className="text-sm font-medium text-[#5A5C56]">
              Current Tier:{' '}
              <span className="text-[#38765A] font-semibold">
                {profile.verificationTier === 'CREDENTIALS_CHECKED'
                  ? 'Verified Pro'
                  : 'Standard Member'}
              </span>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => toggleWorkerOnline(worker.id)}
            className={[
              'rounded-full px-4 py-2 text-sm font-bold transition-all border',
              isOnline
                ? 'bg-[#38765A] border-[#38765A] text-white shadow-sm'
                : 'bg-[#F0EDE5] border-[#E2DED4] text-[#5A5C56]',
            ].join(' ')}
          >
            {isOnline ? '● Available' : '○ Paused'}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('/worker/profile')}
            aria-label="Worker profile settings"
            className="h-10 w-10 rounded-full border border-[#E2DED4] bg-white flex items-center justify-center text-[#242521] hover:bg-[#F0EDE5]"
          >
            <Settings className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Hero Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#242521]">
          Hi {firstName}, ready to earn today?
        </h1>
      </div>

      {/* Weekly Earning Goals Card (Screen 1 Signature Card) */}
      <Card
        surface="tint"
        padding="lg"
        className="flex items-center justify-between gap-4 cursor-pointer"
        onClick={() => setGoalModalOpen(true)}
      >
        <div className="space-y-1.5">
          <p className="text-sm font-semibold text-[#244E3B]">
            Weekly earning goals (tap to adjust)
          </p>
          <p className="text-2xl sm:text-3xl font-extrabold text-[#242521]">
            {formatINR(earnedInr)}{' '}
            <span className="text-base sm:text-lg font-semibold text-[#5A5C56]">
              earned / {formatINR(weeklyGoalInr)} goal
            </span>
          </p>
        </div>

        {/* Circular Progress Ring */}
        <div className="relative h-16 w-16 shrink-0 flex items-center justify-center">
          <svg className="h-16 w-16 -rotate-90" viewBox="0 0 64 64">
            <circle
              cx="32"
              cy="32"
              r={ringRadius}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="6"
            />
            <circle
              cx="32"
              cy="32"
              r={ringRadius}
              fill="none"
              stroke="#38765A"
              strokeWidth="6"
              strokeDasharray={ringCircumference}
              strokeDashoffset={ringOffset}
              strokeLinecap="round"
            />
          </svg>
          <span className="absolute text-sm font-extrabold text-[#244E3B]">
            {progressPct}%
          </span>
        </div>
      </Card>

      {/* 3-Tile Quick Stat Row (Matching Screen 1) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card
          hoverable
          onClick={() => onNavigate('/worker/calendar')}
          className="space-y-2"
        >
          <div className="h-10 w-10 rounded-full bg-amber-100 text-[#D97706] flex items-center justify-center">
            <Clock className="h-5 w-5" />
          </div>
          <div>
            <p className="text-base font-extrabold text-[#242521]">
              {nextUpcomingBooking
                ? formatShortDate(nextUpcomingBooking.scheduledDate)
                : 'Open Today'}
            </p>
            <p className="text-sm text-[#5A5C56]">Next Job</p>
          </div>
        </Card>

        <Card
          hoverable
          onClick={() => onNavigate('/worker/bookings')}
          className="space-y-2"
        >
          <div className="h-10 w-10 rounded-full bg-[#EBF3EF] text-[#38765A] flex items-center justify-center">
            <CalendarCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="text-base font-extrabold text-[#242521]">
              {workerBookings.length} Bookings
            </p>
            <p className="text-sm text-[#5A5C56]">Active &amp; Upcoming</p>
          </div>
        </Card>

        <Card
          hoverable
          onClick={() => onNavigate('/worker/profile')}
          className="space-y-2"
        >
          <div className="h-10 w-10 rounded-full bg-emerald-100 text-[#10B981] flex items-center justify-center">
            <Star className="h-5 w-5 fill-current" />
          </div>
          <div>
            <p className="text-base font-extrabold text-[#242521]">
              {profile.rating.toFixed(1)}
            </p>
            <p className="text-sm text-[#5A5C56]">Average Rating</p>
          </div>
        </Card>
      </div>

      {/* Action Prompt Banner (Matching Screen 1 "Leave feedback..." bar) */}
      {nextUpcomingBooking ? (
        <Card className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="h-11 w-11 rounded-2xl bg-[#EBF3EF] text-[#38765A] flex items-center justify-center shrink-0">
              <UploadCloud className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-medium text-[#5A5C56]">
                {nextUpcomingBooking.state === 'IN_PROGRESS'
                  ? 'Upload deliverable for'
                  : nextUpcomingBooking.state === 'ESCROW_FUNDED'
                    ? 'Ready to start job for'
                    : 'Active engagement with'}{' '}
                {nextUpcomingBooking.customerName}
              </p>
              <p className="text-base font-extrabold text-[#242521]">
                {nextUpcomingBooking.title}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {nextUpcomingBooking.state === 'ESCROW_FUNDED' && (
              <Button
                pill
                onClick={() => startBookingWork(nextUpcomingBooking.id)}
              >
                Start Work
              </Button>
            )}
            {nextUpcomingBooking.state === 'IN_PROGRESS' && (
              <Button
                pill
                onClick={() => setActiveDeliverableBooking(nextUpcomingBooking)}
              >
                Upload Deliverable
              </Button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('/worker/bookings')}
              aria-label="Open bookings"
              className="h-10 w-10 rounded-full hover:bg-[#F0EDE5] flex items-center justify-center text-[#5A5C56]"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </Card>
      ) : null}

      {/* 2x2 Bold Highlight Stat Grid (Matching Screen 1 bottom 4 tiles) */}
      <div className="grid grid-cols-2 gap-4">
        <div
          onClick={() => onNavigate('/worker/profile')}
          className="cursor-pointer rounded-3xl bg-gradient-to-br from-[#38765A] to-[#244E3B] text-white p-5 sm:p-6 shadow-soft flex flex-col justify-between min-h-[132px]"
        >
          <div className="flex justify-end">
            <span className="text-2xl sm:text-3xl font-extrabold">
              {profile.reviewCount}
            </span>
          </div>
          <div className="flex items-center gap-1.5 text-base sm:text-lg font-bold">
            <span>5-Star Streak</span>
            <Flame className="h-5 w-5 text-[#F59E0B] fill-[#F59E0B]" />
          </div>
        </div>

        <div
          onClick={() => onNavigate('/worker/bookings')}
          className="cursor-pointer rounded-3xl bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white p-5 sm:p-6 shadow-soft flex flex-col justify-between min-h-[132px]"
        >
          <div className="flex justify-end">
            <span className="text-2xl sm:text-3xl font-extrabold">
              {profile.completedJobs}
            </span>
          </div>
          <p className="text-base sm:text-lg font-bold">Clients Served</p>
        </div>

        <div
          onClick={() => onNavigate('/worker/calendar')}
          className="cursor-pointer rounded-3xl bg-gradient-to-br from-[#10B981] to-[#059669] text-white p-5 sm:p-6 shadow-soft flex flex-col justify-between min-h-[132px]"
        >
          <div className="flex justify-end">
            <span className="text-2xl sm:text-3xl font-extrabold">
              {Math.max(16, workerBookings.length * 6)}
            </span>
          </div>
          <p className="text-base sm:text-lg font-bold">Hours Booked</p>
        </div>

        <div
          onClick={() => onNavigate('/worker/earnings')}
          className="cursor-pointer rounded-3xl bg-gradient-to-br from-[#242521] to-[#3E403A] text-white p-5 sm:p-6 shadow-soft flex flex-col justify-between min-h-[132px]"
        >
          <div className="flex justify-end">
            <span className="text-2xl sm:text-3xl font-extrabold">100%</span>
          </div>
          <p className="text-base sm:text-lg font-bold">Response Rate</p>
        </div>
      </div>

      {/* Unrestricted Free-Time Skill Adder */}
      <Card className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        <div className="md:col-span-4 flex justify-center">
          <OpenSkillIllustration />
        </div>
        <div className="md:col-span-8 space-y-3">
          <h2 className="text-lg font-extrabold text-[#242521]">
            Have free time? Add any skill—no category limits
          </h2>
          <p className="text-sm text-[#5A5C56]">
            Whether it&apos;s Excel, home cooking, guitar tutoring, bike errands,
            or UI design, add whatever you can help with.
          </p>

          <form onSubmit={handleAddAnySkill} className="flex gap-2">
            <input
              type="text"
              value={newSkillText}
              onChange={(e) => setNewSkillText(e.target.value)}
              placeholder="Type any skill (e.g. Home Cooking, Guitar, Tally)..."
              className="flex-1 rounded-full border border-[#E2DED4] bg-[#FAF9F6] px-4 py-2.5 text-sm text-[#242521] focus:border-[#38765A] focus:outline-none"
            />
            <Button
              type="submit"
              pill
              leftIcon={<Plus className="h-4 w-4" />}
            >
              Add Skill
            </Button>
          </form>

          <div className="flex flex-wrap gap-1.5 pt-1">
            {profile.skills.map((sk) => (
              <span
                key={sk}
                className="rounded-full bg-[#EBF3EF] px-3 py-1 text-xs font-semibold text-[#244E3B]"
              >
                {sk}
              </span>
            ))}
          </div>
        </div>
      </Card>

      {/* Edit Weekly Goal Modal */}
      <Modal
        isOpen={goalModalOpen}
        onClose={() => setGoalModalOpen(false)}
        title="Set Weekly Earning Goal"
        subtitle="Track your free-time earnings progress."
        maxWidth="sm"
      >
        <div className="space-y-4">
          <label className="block text-sm font-bold text-[#242521]">
            Target Weekly Goal (₹ INR)
          </label>
          <input
            type="number"
            min={500}
            step={500}
            value={weeklyGoalInr}
            onChange={(e) => setWeeklyGoalInr(Number(e.target.value))}
            className="w-full rounded-xl border border-[#E2DED4] px-4 py-2.5 text-base font-bold text-[#242521]"
          />
          <div className="flex justify-end">
            <Button pill onClick={() => setGoalModalOpen(false)}>
              Save Goal
            </Button>
          </div>
        </div>
      </Modal>

      {/* Deliverable Upload Modal */}
      <Modal
        isOpen={Boolean(activeDeliverableBooking)}
        onClose={() => setActiveDeliverableBooking(null)}
        title="Submit Deliverable"
        subtitle={activeDeliverableBooking?.title}
        maxWidth="md"
      >
        <form onSubmit={handleSubmitDeliverable} className="space-y-4">
          <textarea
            rows={3}
            required
            value={deliverableNote}
            onChange={(e) => setDeliverableNote(e.target.value)}
            placeholder="Summarize your completed work..."
            className="w-full rounded-xl border border-[#E2DED4] px-3.5 py-2.5 text-sm"
          />
          <input
            type="text"
            value={deliverableFile}
            onChange={(e) => setDeliverableFile(e.target.value)}
            placeholder="File or link reference (e.g. Final_Sheet.xlsx)"
            className="w-full rounded-xl border border-[#E2DED4] px-3.5 py-2.5 text-sm"
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setActiveDeliverableBooking(null)}
            >
              Cancel
            </Button>
            <Button type="submit" pill>
              Send for Approval
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
