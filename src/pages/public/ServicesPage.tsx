import React, { useEffect, useMemo, useState } from 'react';
import { Filter, Search, SlidersHorizontal } from 'lucide-react';
import {
  Booking,
  CategoryTrack,
  CityZone,
  ServicePackage,
} from '../../types';
import { useMarketplace } from '../../context/MarketplaceContext';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { ServiceListCard } from '../../components/profile/ServiceListCard';
import { BookingModal } from '../../components/booking/BookingModal';
import { EscrowPaymentModal } from '../../components/booking/EscrowPaymentModal';
import { EmptyStateIllustration } from '../../assets/illustrations/HiremeIllustrations';

interface ServicesPageProps {
  onNavigate: (path: string) => void;
  initialQuery?: string;
}

const OPEN_SKILL_FILTERS = [
  'All Skills',
  'Excel & Data',
  'Figma Design',
  'Home Cooking',
  'Organizing',
  'React Coding',
  'Event Ops',
];

export const ServicesPage: React.FC<ServicesPageProps> = ({
  onNavigate,
  initialQuery = '',
}) => {
  const { services } = useMarketplace();

  const [query, setQuery] = useState(initialQuery);
  const [selectedTag, setSelectedTag] = useState<string>('All Skills');
  const [selectedTrack, setSelectedTrack] = useState<'ALL' | CategoryTrack>(
    'ALL'
  );
  const [selectedCity, setSelectedCity] = useState<'ALL' | CityZone>('ALL');
  const [maxBudget, setMaxBudget] = useState<number>(10000);

  const [bookingService, setBookingService] = useState<ServicePackage | null>(
    null
  );
  const [pendingEscrowBooking, setPendingEscrowBooking] =
    useState<Booking | null>(null);

  useEffect(() => {
    if (initialQuery) setQuery(initialQuery);
  }, [initialQuery]);

  const filteredServices = useMemo(() => {
    const q = query.trim().toLowerCase();
    const tagMatch =
      selectedTag === 'All Skills'
        ? ''
        : selectedTag.split('&')[0].trim().toLowerCase();

    return services
      .filter((s) => s.active && s.moderationStatus === 'APPROVED')
      .filter((s) => (selectedTrack === 'ALL' ? true : s.track === selectedTrack))
      .filter((s) => (selectedCity === 'ALL' ? true : s.city === selectedCity))
      .filter((s) => s.priceInr <= maxBudget)
      .filter((s) => {
        if (!tagMatch) return true;
        return (
          s.title.toLowerCase().includes(tagMatch) ||
          s.categoryName.toLowerCase().includes(tagMatch) ||
          s.description.toLowerCase().includes(tagMatch)
        );
      })
      .filter((s) => {
        if (!q) return true;
        return (
          s.title.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q) ||
          s.workerName.toLowerCase().includes(q) ||
          s.categoryName.toLowerCase().includes(q) ||
          Object.values(s.customAttributes).some((v) =>
            v.toLowerCase().includes(q)
          )
        );
      });
  }, [
    services,
    query,
    selectedTag,
    selectedTrack,
    selectedCity,
    maxBudget,
  ]);

  const resetFilters = () => {
    setQuery('');
    setSelectedTag('All Skills');
    setSelectedTrack('ALL');
    setSelectedCity('ALL');
    setMaxBudget(10000);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Badge variant="brand" className="mb-2">
            Engine 1 · Ready Offerings
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#242521]">
            Explore Skills &amp; Services
          </h1>
          <p className="text-sm sm:text-base text-[#5A5C56] mt-1">
            Book any skill or service directly with transparent pricing and
            milestone escrow safety.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          pill
          onClick={() => onNavigate('/tasks')}
        >
          Have a Custom Request? Post a Task →
        </Button>
      </div>

      {/* Multi-Filter Bar with Open Skill Pills */}
      <Card padding="md" className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="md:col-span-2 flex items-center gap-2 rounded-full border border-[#E2DED4] bg-[#FAF9F6] px-4 py-2">
            <Search className="h-4 w-4 text-[#38765A] shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search any skill (e.g. Cooking, Excel, Figma, Errands)..."
              className="w-full bg-transparent text-sm text-[#242521] focus:outline-none"
            />
          </div>

          <select
            value={selectedCity}
            onChange={(e) =>
              setSelectedCity(e.target.value as 'ALL' | CityZone)
            }
            aria-label="Filter by city or remote"
            className="rounded-full border border-[#E2DED4] bg-white px-4 py-2 text-sm font-semibold text-[#242521]"
          >
            <option value="ALL">All India &amp; Remote</option>
            <option value="Remote">Remote (Pan-India)</option>
            <option value="Kolkata">Kolkata</option>
            <option value="Bengaluru">Bengaluru</option>
            <option value="Pune">Pune</option>
          </select>

          <select
            value={maxBudget}
            onChange={(e) => setMaxBudget(Number(e.target.value))}
            aria-label="Filter by max budget"
            className="rounded-full border border-[#E2DED4] bg-white px-4 py-2 text-sm font-semibold text-[#242521]"
          >
            <option value={10000}>Budget: Any Price</option>
            <option value={5000}>Up to ₹5,000</option>
            <option value={2500}>Up to ₹2,500</option>
            <option value={1500}>Up to ₹1,500</option>
          </select>
        </div>

        {/* Open-Skill Filter Chips */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E2DED4]">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#5A5C56] mr-1">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#38765A]" />
              Skill:
            </span>
            {OPEN_SKILL_FILTERS.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => setSelectedTag(tag)}
                className={[
                  'rounded-full px-3 py-1 text-xs font-bold transition-colors',
                  selectedTag === tag
                    ? 'bg-[#38765A] text-white'
                    : 'bg-[#F0EDE5] text-[#5A5C56] hover:text-[#242521]',
                ].join(' ')}
              >
                {tag}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {(
              [
                { id: 'ALL', label: 'All' },
                { id: 'DIGITAL', label: 'Remote' },
                { id: 'HOME_LOCAL', label: 'Local' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedTrack(t.id)}
                className={[
                  'rounded-full px-3 py-1 text-xs font-semibold transition-colors',
                  selectedTrack === t.id
                    ? 'bg-[#242521] text-white'
                    : 'bg-white border border-[#E2DED4] text-[#5A5C56]',
                ].join(' ')}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-[#5A5C56]">
        <span>
          Showing <strong className="text-[#242521]">{filteredServices.length}</strong>{' '}
          offerings
        </span>
        {(query ||
          selectedTag !== 'All Skills' ||
          selectedTrack !== 'ALL' ||
          selectedCity !== 'ALL' ||
          maxBudget < 10000) && (
          <button
            type="button"
            onClick={resetFilters}
            className="font-bold text-[#38765A] hover:underline"
          >
            Reset Filters
          </button>
        )}
      </div>

      {/* Services Grid with Mockup 1 Dual CTAs */}
      {filteredServices.length === 0 ? (
        <Card surface="sand" className="text-center py-12 space-y-3">
          <EmptyStateIllustration className="w-28 h-28 mx-auto" />
          <p className="text-base font-bold text-[#242521]">
            No services match your current filters.
          </p>
          <Button variant="outline" size="sm" pill onClick={resetFilters}>
            Clear Filters
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredServices.map((service) => (
            <ServiceListCard
              key={service.id}
              service={service}
              onBook={(svc) => setBookingService(svc)}
              onViewWorker={(slug) => onNavigate(`/p/${slug}`)}
            />
          ))}
        </div>
      )}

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
