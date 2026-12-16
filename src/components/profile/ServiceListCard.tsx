import React, { useState } from 'react';
import { CheckCircle2, Clock, MapPin, Star } from 'lucide-react';
import { PricingModel, ServicePackage } from '../../types';
import { formatINR } from '../../utils/currency';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { Card } from '../common/Card';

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
  const attributeEntries = Object.entries(service.customAttributes).slice(0, 2);

  return (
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
            <Badge variant={service.workMode === 'REMOTE' ? 'info' : 'warning'}>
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
              {attributeEntries.map(([key, value]) => (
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

      <div className="border-t border-[#E2DED4] bg-[#FAF9F6] px-4 py-3 flex items-center justify-between gap-3">
        <div>
          <p className="text-base font-extrabold text-[#242521] leading-none">
            {formatINR(service.priceInr)}
            <span className="ml-1 text-[11px] font-medium text-[#5A5C56]">
              {PRICING_UNIT_LABELS[service.pricingModel]}
            </span>
          </p>
          <p className="mt-1 flex items-center gap-2 text-[11px] text-[#5A5C56]">
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3 w-3 text-[#38765A]" />
              {service.turnaroundLabel}
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="h-3 w-3 text-[#38765A]" />
              {service.city}
            </span>
          </p>
        </div>

        <Button size="sm" onClick={() => onBook(service)}>
          Book Now
        </Button>
      </div>
    </Card>
  );
};
