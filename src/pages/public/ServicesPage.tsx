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

interface ServicesPageProps {
  onNavigate: (path: string) => void;
  initialQuery?: string;
}

export const ServicesPage: React.FC<ServicesPageProps> = ({
  onNavigate,
  initialQuery = '',
}) => {
  const { services, categories } = useMarketplace();

  const [query, setQuery] = useState(initialQuery);
  const [selectedCategory, setSelectedCategory] = useState<string>('ALL');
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
    return services
      .filter((s) => s.active && s.moderationStatus === 'APPROVED')
      .filter((s) =>
        selectedCategory === 'ALL' ? true : s.categoryId === selectedCategory
      )
      .filter((s) => (selectedTrack === 'ALL' ? true : s.track === selectedTrack))
      .filter((s) => (selectedCity === 'ALL' ? true : s.city === selectedCity))
      .filter((s) => s.priceInr <= maxBudget)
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
    selectedCategory,
    selectedTrack,
    selectedCity,
    maxBudget,
  ]);

  const resetFilters = () => {
    setQuery('');
    setSelectedCategory('ALL');
    setSelectedTrack('ALL');
    setSelectedCity('ALL');
    setMaxBudget(10000);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Badge variant="brand" className="mb-2">
            Engine 1 · Packaged Services
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#242521]">
            Explore Verified Services
          </h1>
          <p className="text-sm text-[#5A5C56] mt-1">
            Fixed-scope packages with transparent INR pricing and escrow
            protection.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => onNavigate('/tasks')}
        >
          Need Custom Work? Browse or Post Tasks →
        </Button>
      </div>

      {/* Multi-Filter Control Bar */}
      <Card padding="md" className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="md:col-span-2 flex items-center gap-2 rounded-xl border border-[#E2DED4] bg-[#FAF9F6] px-3 py-2">
            <Search className="h-4 w-4 text-[#38765A] shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search service, skill, tool (e.g. Excel, Figma, React)..."
              className="w-full bg-transparent text-sm text-[#242521] focus:outline-none"
            />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            aria-label="Filter by category"
            className="rounded-xl border border-[#E2DED4] bg-white px-3 py-2 text-sm font-medium text-[#242521]"
          >
            <option value="ALL">All Categories</option>
            {categories
              .filter((c) => c.active)
              .map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
          </select>

          <select
            value={selectedCity}
            onChange={(e) =>
              setSelectedCity(e.target.value as 'ALL' | CityZone)
            }
            aria-label="Filter by city or remote"
            className="rounded-xl border border-[#E2DED4] bg-white px-3 py-2 text-sm font-medium text-[#242521]"
          >
            <option value="ALL">All Cities &amp; Remote</option>
            <option value="Remote">Remote (Pan-India)</option>
            <option value="Kolkata">Kolkata</option>
            <option value="Bengaluru">Bengaluru</option>
            <option value="Pune">Pune</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E2DED4]">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-bold text-[#5A5C56]">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[#38765A]" />
              Track:
            </span>
            {(
              [
                { id: 'ALL', label: 'All Tracks' },
                { id: 'DIGITAL', label: 'Digital / Remote' },
                { id: 'HOME_LOCAL', label: 'Home & Local' },
                { id: 'BUSINESS_SUPPORT', label: 'Business Ops' },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setSelectedTrack(t.id)}
                className={[
                  'rounded-full px-3 py-1 text-xs font-semibold transition-colors',
                  selectedTrack === t.id
                    ? 'bg-[#38765A] text-white'
                    : 'bg-[#F0EDE5] text-[#5A5C56] hover:text-[#242521]',
                ].join(' ')}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1 font-semibold text-[#5A5C56]">
              <Filter className="h-3.5 w-3.5 text-[#38765A]" />
              Max Budget:
            </span>
            <select
              value={maxBudget}
              onChange={(e) => setMaxBudget(Number(e.target.value))}
              aria-label="Filter by max budget"
              className="rounded-lg border border-[#E2DED4] bg-white px-2.5 py-1 text-xs font-semibold text-[#242521]"
            >
              <option value={10000}>Up to ₹10,000</option>
              <option value={5000}>Up to ₹5,000</option>
              <option value={2500}>Up to ₹2,500</option>
              <option value={1500}>Up to ₹1,500</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Results Count */}
      <div className="flex items-center justify-between text-xs text-[#5A5C56]">
        <span>
          Showing <strong className="text-[#242521]">{filteredServices.length}</strong>{' '}
          verified service packages
        </span>
        {(query ||
          selectedCategory !== 'ALL' ||
          selectedTrack !== 'ALL' ||
          selectedCity !== 'ALL' ||
          maxBudget < 10000) && (
          <button
            type="button"
            onClick={resetFilters}
            className="font-semibold text-[#38765A] hover:underline"
          >
            Reset All Filters
          </button>
        )}
      </div>

      {/* Results Grid */}
      {filteredServices.length === 0 ? (
        <Card surface="sand" className="text-center py-12 space-y-3">
          <p className="text-base font-bold text-[#242521]">
            No services match your current filters.
          </p>
          <p className="text-xs text-[#5A5C56]">
            Try broadening your city zone, budget ceiling, or keyword search.
          </p>
          <Button variant="outline" size="sm" onClick={resetFilters}>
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
