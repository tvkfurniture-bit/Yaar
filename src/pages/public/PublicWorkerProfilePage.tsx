import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  GraduationCap,
  Languages,
  Lock,
  MessageSquare,
  QrCode,
  Send,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { Booking, ServicePackage } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useMarketplace } from '../../context/MarketplaceContext';
import { formatShortDate } from '../../utils/date';
import { ProfileHeader } from '../../components/profile/ProfileHeader';
import { PortfolioGallery } from '../../components/profile/PortfolioGallery';
import { ServiceListCard } from '../../components/profile/ServiceListCard';
import { QRShareModal } from '../../components/profile/QRShareModal';
import { BookingModal } from '../../components/booking/BookingModal';
import { EscrowPaymentModal } from '../../components/booking/EscrowPaymentModal';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Modal } from '../../components/common/Modal';
import { Tabs } from '../../components/common/Tabs';

interface PublicWorkerProfilePageProps {
  slug: string;
  onNavigate: (path: string) => void;
}

type ProfileSectionTab = 'SERVICES' | 'TERMS' | 'REVIEWS';

export const PublicWorkerProfilePage: React.FC<
  PublicWorkerProfilePageProps
> = ({ slug, onNavigate }) => {
  const { currentUser } = useAuth();
  const { users, services, reviews, inquiries, sendInquiryMessage } =
    useMarketplace();

  const [activeTab, setActiveTab] = useState<ProfileSectionTab>('SERVICES');
  const [shareOpen, setShareOpen] = useState(false);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquiryText, setInquiryText] = useState('');
  const [bookingService, setBookingService] = useState<ServicePackage | null>(
    null
  );
  const [pendingEscrowBooking, setPendingEscrowBooking] =
    useState<Booking | null>(null);

  const worker = useMemo(
    () =>
      users.find((u) => u.workerProfile?.slug === slug) ??
      users.find((u) => u.role === 'WORKER' && u.workerProfile),
    [users, slug]
  );

  const workerServices = useMemo(
    () =>
      worker
        ? services.filter(
            (s) =>
              s.workerId === worker.id &&
              s.active &&
              s.moderationStatus === 'APPROVED'
          )
        : [],
    [services, worker]
  );

  const workerReviews = useMemo(
    () => (worker ? reviews.filter((r) => r.workerId === worker.id) : []),
    [reviews, worker]
  );

  const threadMessages = useMemo(
    () => (worker ? inquiries.filter((m) => m.workerId === worker.id) : []),
    [inquiries, worker]
  );

  if (!worker || !worker.workerProfile) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12 text-center space-y-4">
        <h1 className="text-2xl font-bold text-[#242521]">
          Worker Profile Not Found
        </h1>
        <Button onClick={() => onNavigate('/workers')}>
          Back to Professionals Directory
        </Button>
      </div>
    );
  }

  const profile = worker.workerProfile;

  const handleHireDirect = () => {
    if (workerServices.length > 0) {
      setBookingService(workerServices[0]);
    } else {
      onNavigate('/customer/post-task');
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryText.trim()) return;
    sendInquiryMessage({
      workerId: worker.id,
      senderId: currentUser?.id ?? 'guest-visitor',
      senderName: currentUser?.name ?? 'Prospective Client',
      senderRole: currentUser?.role ?? 'CUSTOMER',
      text: inquiryText,
    });
    setInquiryText('');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-7">
      <button
        type="button"
        onClick={() => onNavigate('/workers')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A5C56] hover:text-[#242521]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Talent Directory
      </button>

      <ProfileHeader
        worker={worker}
        onShareClick={() => setShareOpen(true)}
        onInquiryClick={() => setInquiryOpen(true)}
        onHireDirectClick={handleHireDirect}
      />

      {/* Mockup 2 Inspired Direct Hiring Link Banner + Mockup 3 Performance Strip */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-5 rounded-2xl bg-[#244E3B] text-white p-5 flex items-center justify-between gap-3 shadow-soft">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-[#EBF3EF]">
              Direct Hiring Link
            </p>
            <p className="text-sm font-bold mt-0.5">
              Share /p/{profile.slug}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setShareOpen(true)}
              aria-label="Open QR code"
              className="h-9 w-9 rounded-full bg-[#EBF3EF] text-[#244E3B] flex items-center justify-center hover:bg-white transition-colors"
            >
              <QrCode className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setShareOpen(true)}
              className="rounded-full bg-[#EBF3EF] text-[#244E3B] px-3.5 py-2 text-xs font-extrabold hover:bg-white transition-colors"
            >
              Generate Link
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 grid grid-cols-3 gap-3">
          <Card padding="sm" className="text-center flex flex-col justify-center">
            <p className="text-xl sm:text-2xl font-extrabold text-[#242521]">
              {profile.completedJobs}+
            </p>
            <p className="text-[11px] font-semibold text-[#5A5C56]">
              Projects Completed
            </p>
          </Card>
          <Card padding="sm" className="text-center flex flex-col justify-center">
            <p className="text-xl sm:text-2xl font-extrabold text-[#38765A]">
              {profile.rating.toFixed(2)}★
            </p>
            <p className="text-[11px] font-semibold text-[#5A5C56]">
              {profile.reviewCount} Verified Reviews
            </p>
          </Card>
          <Card padding="sm" className="text-center flex flex-col justify-center">
            <p className="text-sm sm:text-base font-extrabold text-[#242521]">
              {profile.responseTimeLabel.replace('Replies in ', '')}
            </p>
            <p className="text-[11px] font-semibold text-[#5A5C56]">
              Median Response
            </p>
          </Card>
        </div>
      </div>

      {/* About, Credentials & Bio */}
      <Card className="space-y-4">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
          <div className="space-y-3 flex-1">
            <h2 className="text-lg font-bold text-[#242521]">
              About &amp; Verified Credentials
            </h2>
            <p className="text-sm text-[#5A5C56] leading-relaxed">
              {profile.bio}
            </p>
          </div>

          <div className="md:w-72 shrink-0 space-y-2 text-xs">
            <div className="rounded-xl border border-[#E2DED4] bg-[#FAF9F6] p-3 flex items-start gap-2.5">
              <GraduationCap className="h-4 w-4 text-[#38765A] shrink-0 mt-0.5" />
              <div>
                <p className="text-[10px] font-bold uppercase text-[#5A5C56]">
                  Education
                </p>
                <p className="font-semibold text-[#242521]">
                  {profile.education}
                </p>
              </div>
            </div>
            <div className="rounded-xl border border-[#E2DED4] bg-[#FAF9F6] p-3 flex items-start gap-2.5">
              <Languages className="h-4 w-4 text-[#38765A] shrink-0 mt-0.5" />
              <div>
                <p className="text-[10px] font-bold uppercase text-[#5A5C56]">
                  Languages Spoken
                </p>
                <p className="font-semibold text-[#242521]">
                  {profile.languages.join(', ')}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-2 border-t border-[#E2DED4]">
          {profile.skills.map((skill) => (
            <Badge key={skill} variant="brand">
              {skill}
            </Badge>
          ))}
        </div>
      </Card>

      {/* Mockup 4 Inspired Segmented Section Tabs */}
      <Tabs<ProfileSectionTab>
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={[
          {
            id: 'SERVICES',
            label: 'Services & Portfolio',
            count: workerServices.length,
          },
          { id: 'TERMS', label: 'Terms & Availability' },
          {
            id: 'REVIEWS',
            label: 'Verified Reviews',
            count: workerReviews.length,
          },
        ]}
      />

      {/* TAB 1: SERVICES & PORTFOLIO */}
      {activeTab === 'SERVICES' && (
        <div className="space-y-8">
          <section className="space-y-4">
            <h2 className="text-lg font-bold text-[#242521]">
              Active Service Packages ({workerServices.length})
            </h2>
            {workerServices.length === 0 ? (
              <Card surface="sand" className="text-center py-8">
                <p className="text-sm text-[#5A5C56]">
                  No active packaged services listed. Send an inquiry or post a
                  custom task.
                </p>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {workerServices.map((svc) => (
                  <ServiceListCard
                    key={svc.id}
                    service={svc}
                    hideWorkerLink
                    onBook={(selected) => setBookingService(selected)}
                  />
                ))}
              </div>
            )}
          </section>

          <PortfolioGallery items={profile.portfolio} />
        </div>
      )}

      {/* TAB 2: TERMS & WEEKLY AVAILABILITY (Mockup 4 Terms Cards) */}
      {activeTab === 'TERMS' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="space-y-3">
            <h2 className="text-base font-bold text-[#242521]">
              Engagement Terms &amp; Safeguards
            </h2>
            <div className="space-y-2.5 text-xs">
              <div className="rounded-xl border border-[#E2DED4] bg-[#FAF9F6] p-3.5 flex items-start gap-3">
                <Lock className="h-4 w-4 text-[#38765A] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-[#242521]">
                    100% Simulated Escrow Deposit
                  </p>
                  <p className="text-[#5A5C56] mt-0.5">
                    Funds are locked before work starts and released to the
                    professional only upon your milestone sign-off.
                  </p>
                </div>
              </div>
              <div className="rounded-xl border border-[#E2DED4] bg-[#FAF9F6] p-3.5 flex items-start gap-3">
                <CheckCircle2 className="h-4 w-4 text-[#38765A] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-[#242521]">
                    Immutable Scope-Lock Contract
                  </p>
                  <p className="text-[#5A5C56] mt-0.5">
                    Deliverables, turnaround dates, and pricing are locked at
                    booking confirmation to prevent scope creep.
                  </p>
                </div>
              </div>
              <div className="rounded-xl border border-[#E2DED4] bg-[#FAF9F6] p-3.5 flex items-start gap-3">
                <MessageSquare className="h-4 w-4 text-[#38765A] shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-[#242521]">
                    Privacy-Guarded Communication
                  </p>
                  <p className="text-[#5A5C56] mt-0.5">
                    Personal phone numbers, Aadhaar IDs, and street addresses
                    remain masked until escrow confirmation.
                  </p>
                </div>
              </div>
            </div>
          </Card>

          <Card surface="sand" className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#244E3B]">
                <Calendar className="h-4 w-4 text-[#38765A]" />
                Weekly Availability ({profile.availability.serviceRadiusKm} km
                radius)
              </span>
              <Badge
                variant={profile.availability.isOnline ? 'success' : 'neutral'}
                dot
              >
                {profile.availability.isOnline ? 'Online' : 'Paused'}
              </Badge>
            </div>
            <div className="space-y-1.5 text-xs">
              {profile.availability.weeklyBlocks.map((wb) => {
                const slots = [
                  wb.morning ? 'Morning' : null,
                  wb.afternoon ? 'Afternoon' : null,
                  wb.evening ? 'Evening' : null,
                ].filter(Boolean);
                return (
                  <div
                    key={wb.day}
                    className="flex items-center justify-between rounded-lg bg-white border border-[#E2DED4] px-3 py-1.5"
                  >
                    <span className="font-bold text-[#242521]">{wb.day}</span>
                    <span className="text-[#5A5C56]">
                      {slots.length > 0 ? slots.join(' · ') : 'Off'}
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      )}

      {/* TAB 3: VERIFIED REVIEWS */}
      {activeTab === 'REVIEWS' && (
        <section className="space-y-4">
          {workerReviews.length === 0 ? (
            <Card surface="sand" className="text-sm text-[#5A5C56]">
              Completed bookings on HIREME appear here with verified ratings.
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {workerReviews.map((rev) => (
                <Card key={rev.id} className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <p className="text-sm font-bold text-[#242521]">
                        {rev.customerName}
                      </p>
                      <p className="text-[11px] text-[#5A5C56]">
                        {formatShortDate(rev.createdAt)}
                      </p>
                    </div>
                    <Badge
                      variant="success"
                      icon={<Star className="h-3 w-3 fill-current" />}
                    >
                      {rev.rating.toFixed(1)}
                    </Badge>
                  </div>
                  <p className="text-xs text-[#242521] leading-relaxed">
                    &ldquo;{rev.comment}&rdquo;
                  </p>
                  <div className="flex flex-wrap gap-3 pt-1 text-[11px] text-[#5A5C56]">
                    <span>Communication: {rev.communicationScore}/5</span>
                    <span>Punctuality: {rev.punctualityScore}/5</span>
                    <span>Quality: {rev.qualityScore}/5</span>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </section>
      )}

      <QRShareModal
        isOpen={shareOpen}
        onClose={() => setShareOpen(false)}
        workerName={worker.name}
        workerHeadline={profile.headline}
        slug={profile.slug}
      />

      {/* Mockup 4 Inspired Interactive Pre-Booking Chat Modal */}
      <Modal
        isOpen={inquiryOpen}
        onClose={() => setInquiryOpen(false)}
        title={`Chat with ${worker.name}`}
        subtitle={`${profile.availability.isOnline ? 'Online' : 'Away'} · Privacy-Guarded In-App Messaging`}
        maxWidth="md"
      >
        <div className="space-y-4">
          <div className="max-h-72 overflow-y-auto space-y-2.5 rounded-xl border border-[#E2DED4] bg-[#FAF9F6] p-3">
            {threadMessages.length === 0 ? (
              <p className="text-center text-xs text-[#5A5C56] py-6">
                Start a conversation with {worker.name} about scope, timing, or
                deliverables.
              </p>
            ) : (
              threadMessages.map((msg) => {
                const isFromWorker = msg.senderId === worker.id;
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      isFromWorker ? 'items-start' : 'items-end'
                    }`}
                  >
                    <div
                      className={[
                        'max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed',
                        isFromWorker
                          ? 'bg-white border border-[#E2DED4] text-[#242521]'
                          : 'bg-[#38765A] text-white',
                      ].join(' ')}
                    >
                      <p className="font-bold text-[10px] opacity-80 mb-0.5">
                        {msg.senderName}
                      </p>
                      <p>{msg.text}</p>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <form onSubmit={handleSendMessage} className="flex items-center gap-2">
            <input
              type="text"
              value={inquiryText}
              onChange={(e) => setInquiryText(e.target.value)}
              placeholder="Type a message..."
              className="flex-1 rounded-full border border-[#E2DED4] bg-white px-4 py-2 text-sm text-[#242521] focus:border-[#38765A] focus:outline-none"
            />
            <Button
              type="submit"
              pill
              size="sm"
              leftIcon={<Send className="h-3.5 w-3.5" />}
            >
              Send
            </Button>
          </form>

          <p className="flex items-center gap-1.5 text-[11px] text-[#5A5C56]">
            <ShieldCheck className="h-3.5 w-3.5 text-[#38765A] shrink-0" />
            Communication is logged inside HIREME to protect both parties under
            our Escrow Charter.
          </p>
        </div>
      </Modal>

      <BookingModal
        service={bookingService}
        isOpen={Boolean(bookingService)}
        onClose={() => setBookingService(null)}
        onBookingCreated={(bk) => setPendingEscrowBooking(bk)}
      />

      <EscrowPaymentModal
        booking={pendingEscrowBooking}
        isOpen={Boolean(pendingEscrowBooking)}
        onClose={() => setPendingEscrowBooking(null)}
      />
    </div>
  );
};
