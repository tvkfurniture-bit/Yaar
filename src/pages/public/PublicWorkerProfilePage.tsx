import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  GraduationCap,
  Languages,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { Booking, ServicePackage } from '../../types';
import { useMarketplace } from '../../context/MarketplaceContext';
import { useNotifications } from '../../context/NotificationContext';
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

interface PublicWorkerProfilePageProps {
  slug: string;
  onNavigate: (path: string) => void;
}

export const PublicWorkerProfilePage: React.FC<
  PublicWorkerProfilePageProps
> = ({ slug, onNavigate }) => {
  const { users, services, reviews } = useMarketplace();
  const { notify } = useNotifications();

  const [shareOpen, setShareOpen] = useState(false);
  const [inquiryOpen, setInquiryOpen] = useState(false);
  const [inquiryMessage, setInquiryMessage] = useState('');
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

  const handleSendInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (inquiryMessage.trim().length < 5) return;
    notify(
      `Inquiry Sent to ${worker.name}`,
      'Privacy Guard active: contact happens inside HIREME until booking confirmation.'
    );
    setInquiryMessage('');
    setInquiryOpen(false);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-8">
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

      {/* About, Credentials & Availability Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 space-y-4">
          <h2 className="text-lg font-bold text-[#242521]">
            About &amp; Verified Credentials
          </h2>
          <p className="text-sm text-[#5A5C56] leading-relaxed">
            {profile.bio}
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <div className="rounded-xl border border-[#E2DED4] bg-[#FAF9F6] p-3 flex items-start gap-2.5">
              <GraduationCap className="h-4 w-4 text-[#38765A] shrink-0 mt-0.5" />
              <div>
                <p className="text-[11px] font-bold uppercase text-[#5A5C56]">
                  Education
                </p>
                <p className="text-xs font-semibold text-[#242521]">
                  {profile.education}
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-[#E2DED4] bg-[#FAF9F6] p-3 flex items-start gap-2.5">
              <Languages className="h-4 w-4 text-[#38765A] shrink-0 mt-0.5" />
              <div>
                <p className="text-[11px] font-bold uppercase text-[#5A5C56]">
                  Languages Spoken
                </p>
                <p className="text-xs font-semibold text-[#242521]">
                  {profile.languages.join(', ')}
                </p>
              </div>
            </div>
          </div>

          <div>
            <p className="text-xs font-bold uppercase tracking-wide text-[#5A5C56] mb-2">
              Verified Skill Tags
            </p>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((skill) => (
                <Badge key={skill} variant="brand">
                  {skill}
                </Badge>
              ))}
            </div>
          </div>
        </Card>

        <Card surface="sand" className="space-y-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#244E3B]">
            <Calendar className="h-4 w-4 text-[#38765A]" />
            Weekly Availability Snapshot
          </div>
          <div className="space-y-1.5 text-xs">
            {profile.availability.weeklyBlocks.map((wb) => {
              const slots = [
                wb.morning ? 'AM' : null,
                wb.afternoon ? 'PM' : null,
                wb.evening ? 'Eve' : null,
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
          <div className="flex items-start gap-2 text-[11px] text-[#5A5C56] pt-1">
            <ShieldCheck className="h-4 w-4 text-[#38765A] shrink-0" />
            <span>
              Privacy Guard: Personal Aadhaar, PAN, and residential address are
              never exposed on public profiles.
            </span>
          </div>
        </Card>
      </div>

      {/* Active Service Listings */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-[#242521]">
            Active Service Packages ({workerServices.length})
          </h2>
        </div>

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

      {/* Visual Portfolio Grid */}
      <PortfolioGallery items={profile.portfolio} />

      {/* Verified Client Reviews */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold text-[#242521]">
          Verified Client Reviews ({profile.reviewCount})
        </h2>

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

      <QRShareModal
        isOpen={shareOpen}
        onClose={() => setShareOpen(false)}
        workerName={worker.name}
        workerHeadline={profile.headline}
        slug={profile.slug}
      />

      <Modal
        isOpen={inquiryOpen}
        onClose={() => setInquiryOpen(false)}
        title={`Send Inquiry to ${worker.name}`}
        subtitle="Direct pre-booking message (no personal contact numbers shared)."
        maxWidth="sm"
      >
        <form onSubmit={handleSendInquiry} className="space-y-4">
          <textarea
            rows={4}
            required
            value={inquiryMessage}
            onChange={(e) => setInquiryMessage(e.target.value)}
            placeholder="Describe your task scope, timeline, or question..."
            className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm"
          />
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setInquiryOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Send Inquiry</Button>
          </div>
        </form>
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
