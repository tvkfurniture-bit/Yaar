import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Eye,
  MapPin,
  ShieldCheck,
  Star,
} from 'lucide-react';
import { PricingModel, ServicePackage } from '../../types';
import { formatINR } from '../../utils/currency';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { Card } from '../common/Card';
import { Modal } from '../common/Modal';

interface ServiceListCardProps {
  service: ServicePackage;
  onBook: (service: ServicePackage) => void;
  onViewWorker?: (workerSlug: string) => void;
  hideWorkerLink?: boolean;
}

const PRICING_UNIT_LABELS: Record<PricingModel, string> = {
  FIXED: 'Fixed Package',
  HOURLY: '/ hour',
  PER_DAY: '/ day',
  PER_UNIT: '/ unit',
};

export const ServiceListCard: React.FC<ServiceListCardProps> = ({
  service,
  onBook,
  onViewWorker,
  hideWorkerLink = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const attributeEntries = Object.entries(service.customAttributes);

  return (
    <>
      <Card
        padding="none"
        className="overflow-hidden flex flex-col justify-between h-full"
      >
        <div>
          <div className="relative h-40 bg-[#F0EDE5]">
            {!imgFailed ? (
              <img
                src={service.coverImageUrl}
                alt={service.title}
                onError={() => setImgFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="h-full w-full flex items-center justify-center text-xs font-semibold text-[#5A5C56]">
                {service.categoryName}
              </div>
            )}
            <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
              <Badge variant="brand">{service.categoryName}</Badge>
              <Badge
                variant={service.workMode === 'REMOTE' ? 'info' : 'warning'}
              >
                {service.workMode === 'REMOTE' ? 'Remote' : service.city}
              </Badge>
            </div>
          </div>

          <div className="p-4 space-y-2.5">
            {!hideWorkerLink && (
              <div className="flex items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => onViewWorker?.(service.workerSlug)}
                  className="font-semibold text-[#38765A] hover:underline truncate"
                >
                  by {service.workerName}
                </button>
                <span className="inline-flex items-center gap-1 font-semibold text-[#242521] shrink-0">
                  <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                  {service.rating.toFixed(1)} ({service.bookingsCount})
                </span>
              </div>
            )}

            <h3 className="text-base font-bold text-[#242521] leading-snug">
              {service.title}
            </h3>

            <p className="text-xs text-[#5A5C56] line-clamp-2 leading-relaxed">
              {service.description}
            </p>

            <ul className="space-y-1 pt-1">
              {service.deliverables.slice(0, 2).map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-1.5 text-xs text-[#242521]"
                >
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#38765A] shrink-0" />
                  <span className="truncate">{item}</span>
                </li>
              ))}
            </ul>

            {attributeEntries.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {attributeEntries.slice(0, 2).map(([key, value]) => (
                  <span
                    key={key}
                    className="rounded-md bg-[#FAF9F6] border border-[#E2DED4] px-2 py-0.5 text-[11px] text-[#5A5C56]"
                  >
                    {value}
                  </span>
                ))}
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-[#E2DED4] bg-[#FAF9F6] px-4 py-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <p className="text-base font-extrabold text-[#242521] leading-none">
              {formatINR(service.priceInr)}
              <span className="ml-1 text-[11px] font-medium text-[#5A5C56]">
                {PRICING_UNIT_LABELS[service.pricingModel]}
              </span>
            </p>
            <div className="flex items-center gap-2 text-[11px] text-[#5A5C56]">
              <span className="inline-flex items-center gap-1">
                <Clock className="h-3 w-3 text-[#38765A]" />
                {service.turnaroundLabel}
              </span>
              <span className="inline-flex items-center gap-1">
                <MapPin className="h-3 w-3 text-[#38765A]" />
                {service.city}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button
              size="sm"
              variant="outline"
              leftIcon={<Eye className="h-3.5 w-3.5" />}
              onClick={() => setDetailsOpen(true)}
            >
              View Details
            </Button>
            <Button size="sm" onClick={() => onBook(service)}>
              Book Now
            </Button>
          </div>
        </div>
      </Card>

      {/* Full Service Package Details Modal */}
      <Modal
        isOpen={detailsOpen}
        onClose={() => setDetailsOpen(false)}
        title={service.title}
        subtitle={`${service.categoryName} · Provided by ${service.workerName}`}
        maxWidth="md"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#E2DED4] bg-[#FAF9F6] p-3.5">
            <div>
              <p className="text-[11px] font-bold uppercase text-[#5A5C56]">
                Package Rate
              </p>
              <p className="text-xl font-extrabold text-[#242521]">
                {formatINR(service.priceInr)}{' '}
                <span className="text-xs font-medium text-[#5A5C56]">
                  {PRICING_UNIT_LABELS[service.pricingModel]}
                </span>
              </p>
            </div>
            <div className="text-right text-xs text-[#5A5C56]">
              <p className="font-bold text-[#242521]">
                Turnaround: {service.turnaroundLabel}
              </p>
              <p>
                {service.workMode} · {service.city}
              </p>
            </div>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-bold uppercase text-[#5A5C56]">
              Scope &amp; Description
            </p>
            <p className="text-sm text-[#242521] leading-relaxed">
              {service.description}
            </p>
          </div>

          <div className="space-y-1.5">
            <p className="text-xs font-bold uppercase text-[#5A5C56]">
              Included Deliverables
            </p>
            <ul className="space-y-1.5">
              {service.deliverables.map((d) => (
                <li
                  key={d}
                  className="flex items-center gap-2 text-xs text-[#242521]"
                >
                  <CheckCircle2 className="h-4 w-4 text-[#38765A] shrink-0" />
                  <span>{d}</span>
                </li>
              ))}
            </ul>
          </div>

          {attributeEntries.length > 0 && (
            <div className="rounded-xl border border-[#E2DED4] bg-[#FAF9F6] p-3 space-y-1.5 text-xs">
              <p className="font-bold text-[#242521]">Specifications</p>
              <div className="grid grid-cols-2 gap-2">
                {attributeEntries.map(([key, value]) => (
                  <div key={key}>
                    <span className="text-[#5A5C56] capitalize">{key}: </span>
                    <span className="font-semibold text-[#242521]">
                      {value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="flex items-start gap-2 rounded-xl border border-[#38765A]/20 bg-[#EBF3EF] p-3 text-xs text-[#244E3B]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#38765A] mt-0.5" />
            <div>
              <p className="font-bold">Cancellation &amp; Escrow Policy</p>
              <p>{service.cancellationPolicy}</p>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E2DED4]">
            {!hideWorkerLink ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setDetailsOpen(false);
                  onViewWorker?.(service.workerSlug);
                }}
              >
                View Worker Profile
              </Button>
            ) : (
              <div />
            )}
            <Button
              size="sm"
              onClick={() => {
                setDetailsOpen(false);
                onBook(service);
              }}
            >
              Proceed to Book →
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};
