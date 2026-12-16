import React from 'react';
import {
  Clock,
  MapPin,
  MessageSquare,
  QrCode,
  ShieldCheck,
  Star,
  Zap,
} from 'lucide-react';
import { User } from '../../types';
import { formatINR } from '../../utils/currency';
import { Avatar } from '../common/Avatar';
import { Badge, getVerificationBadgeMeta } from '../common/Badge';
import { Button } from '../common/Button';
import { Card } from '../common/Card';

interface ProfileHeaderProps {
  worker: User;
  onShareClick: () => void;
  onInquiryClick: () => void;
  onHireDirectClick: () => void;
}

export const ProfileHeader: React.FC<ProfileHeaderProps> = ({
  worker,
  onShareClick,
  onInquiryClick,
  onHireDirectClick,
}) => {
  const profile = worker.workerProfile;
  if (!profile) return null;

  const verification = getVerificationBadgeMeta(profile.verificationTier);
  const { isOnline, mode } = profile.availability;

  return (
    <Card padding="lg" className="relative overflow-hidden">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="flex flex-col sm:flex-row sm:items-start gap-4">
          <Avatar
            src={worker.avatarUrl}
            name={worker.name}
            size="xl"
            isOnline={isOnline}
          />
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-extrabold text-[#242521]">
                {worker.name}
              </h1>
              <Badge
                variant={verification.variant}
                icon={<ShieldCheck className="h-3.5 w-3.5" />}
              >
                {verification.label}
              </Badge>
              <Badge variant={isOnline ? 'success' : 'neutral'} dot>
                {isOnline ? 'Available Now' : 'Currently Paused'}
              </Badge>
            </div>

            <p className="text-sm sm:text-base font-semibold text-[#38765A]">
              {profile.headline}
            </p>

            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#5A5C56]">
              <span className="inline-flex items-center gap-1 font-medium text-[#242521]">
                <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                {profile.rating.toFixed(2)} ({profile.reviewCount} reviews)
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3.5 w-3.5 text-[#38765A]" />
                {profile.city} · {mode}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3.5 w-3.5 text-[#38765A]" />
                {profile.responseTimeLabel}
              </span>
              <span className="inline-flex items-center gap-1 font-medium text-[#242521]">
                {profile.completedJobs} completed jobs
              </span>
            </div>
          </div>
        </div>

        {/* Rates & Public Actions */}
        <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end justify-between gap-3 border-t lg:border-t-0 pt-4 lg:pt-0 border-[#E2DED4]">
          <div className="lg:text-right">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5A5C56]">
              Starting Rates
            </p>
            <p className="text-lg sm:text-xl font-extrabold text-[#242521]">
              {formatINR(profile.hourlyRateInr)}
              <span className="text-xs font-medium text-[#5A5C56]"> / hr</span>
              <span className="mx-2 text-[#E2DED4]">|</span>
              {formatINR(profile.dayRateInr)}
              <span className="text-xs font-medium text-[#5A5C56]"> / day</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<QrCode className="h-4 w-4" />}
              onClick={onShareClick}
            >
              Share Profile
            </Button>
            <Button
              variant="secondary"
              size="sm"
              leftIcon={<MessageSquare className="h-4 w-4" />}
              onClick={onInquiryClick}
            >
              Send Inquiry
            </Button>
            <Button
              size="sm"
              leftIcon={<Zap className="h-4 w-4" />}
              onClick={onHireDirectClick}
            >
              Hire Direct
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
};
