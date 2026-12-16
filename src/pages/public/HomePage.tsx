import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
} from 'lucide-react';
import { Booking, CityZone, ServicePackage } from '../../types';
import { useMarketplace } from '../../context/MarketplaceContext';
import { formatINR } from '../../utils/currency';
import { Avatar } from '../../components/common/Avatar';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { ServiceListCard } from '../../components/profile/ServiceListCard';
import { BookingModal } from '../../components/booking/BookingModal';
import { EscrowPaymentModal } from '../../components/booking/EscrowPaymentModal';

interface HomePageProps {
  onNavigate: (path: string, initialQuery?: string) => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const { users, services, tasks, categories } = useMarketplace();

  const [searchQuery, setSearchQuery] = useState('');
  const [cityFilter, setCityFilter] = useState<'ALL' | CityZone>('ALL');
  const [bookingService, setBookingService] = useState<ServicePackage | null>(
    null
  );
  const [pendingEscrowBooking, setPendingEscrowBooking] =
    useState<Booking | null>(null);

  const workers = useMemo(
    () => users.filter((u) => u.role === 'WORKER' && !u.suspended && u.workerProfile),
    [users]
  );

  const filteredServices = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return services
      .filter((s) => s.active && s.moderationStatus === 'APPROVED')
      .filter((s) => (cityFilter === 'ALL' ? true : s.city === cityFilter))
      .filter((s) => {
        if (!q) return true;
        return (
          s.title.toLowerCase().includes(q) ||
          s.categoryName.toLowerCase().includes(q) ||
          s.workerName.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q)
        );
      });
  }, [services, searchQuery, cityFilter]);

  const filteredWorkers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return workers
      .filter((w) =>
        cityFilter === 'ALL'
          ? true
          : cityFilter === 'Remote'
            ? w.workerProfile?.availability.mode !== 'ONSITE'
            : w.city === cityFilter
      )
      .filter((w) => {
        if (!q) return true;
        return (
          w.name.toLowerCase().includes(q) ||
          w.workerProfile?.headline.toLowerCase().includes(q) ||
          w.workerProfile?.skills.some((sk) => sk.toLowerCase().includes(q))
        );
      });
  }, [workers, searchQuery, cityFilter]);

  const openTasks = useMemo(
    () =>
      tasks
        .filter((t) => t.moderationStatus === 'APPROVED' && t.status !== 'CLOSED')
        .slice(0, 3),
    [tasks]
  );

  return (
    <div className="space-y-14 pb-10">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#E2DED4] bg-gradient-to-b from-[#EBF3EF]/85 via-[#FAF9F6] to-[#FAF9F6]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-16">
          <div className="max-w-3xl space-y-5">
            <Badge variant="brand" icon={<Sparkles className="h-3.5 w-3.5" />}>
              India&apos;s Unified Three-Engine Workforce Marketplace
            </Badge>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#242521] leading-[1.12]">
              Your Time. Your Skills.{' '}
              <span className="text-[#38765A]">Your Earning Opportunities.</span>
            </h1>

            <p className="text-base sm:text-lg text-[#5A5C56] leading-relaxed max-w-2xl">
              Book verified professionals for remote digital sprints across India
              or trusted on-site specialists in{' '}
              <strong className="text-[#242521]">Kolkata, Bengaluru &amp; Pune</strong>
              —backed by milestone escrow and a ₹0 worker application fee charter.
            </p>

            {/* Live Search Bar */}
            <div className="rounded-2xl border border-[#E2DED4] bg-white p-2 shadow-soft flex flex-col sm:flex-row gap-2">
              <div className="flex-1 flex items-center gap-2.5 px-3 py-2">
                <Search className="h-4 w-4 text-[#38765A] shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search Excel clean-up, Figma, Home organizing, React..."
                  className="w-full text-sm text-[#242521] placeholder:text-[#5A5C56] focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-2 border-t sm:border-t-0 sm:border-l border-[#E2DED4] pt-2 sm:pt-0 sm:pl-2">
                <MapPin className="h-4 w-4 text-[#38765A] ml-2 shrink-0" />
                <select
                  value={cityFilter}
                  onChange={(e) =>
                    setCityFilter(e.target.value as 'ALL' | CityZone)
                  }
                  aria-label="Filter by city or remote"
                  className="bg-transparent text-sm font-semibold text-[#242521] pr-2 py-2 focus:outline-none"
                >
                  <option value="ALL">All Zones</option>
                  <option value="Remote">Remote (Pan-India)</option>
                  <option value="Kolkata">Kolkata</option>
                  <option value="Bengaluru">Bengaluru</option>
                  <option value="Pune">Pune</option>
                </select>
                <Button
                  onClick={() => onNavigate('/services', searchQuery)}
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                >
                  Explore
                </Button>
              </div>
            </div>

            {/* Quick Category Pills */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs font-semibold text-[#5A5C56]">
                Popular:
              </span>
              {categories
                .filter((c) => c.active)
                .slice(0, 5)
                .map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSearchQuery(cat.name.split(' ')[0])}
                    className="rounded-full border border-[#E2DED4] bg-white px-3 py-1 text-xs font-semibold text-[#242521] hover:border-[#38765A] hover:bg-[#EBF3EF] transition-colors"
                  >
                    {cat.name}
                  </button>
                ))}
            </div>
          </div>
        </div>
      </section>

      {/* Three Unified Commercial Engines */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#38765A]">
              Unified Architecture
            </p>
            <h2 className="text-2xl font-extrabold text-[#242521]">
              Three Commercial Engines. One Verified Identity.
            </h2>
          </div>
          <Button
            variant="ghost"
            size="sm"
            rightIcon={<ArrowRight className="h-4 w-4" />}
            onClick={() => onNavigate('/how-it-works')}
          >
            How HIREME Works
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Card hoverable onClick={() => onNavigate('/services')}>
            <Badge variant="brand" className="mb-3">
              Engine 1 · Services
            </Badge>
            <h3 className="text-lg font-bold text-[#242521]">
              Packaged Fixed-Price Services
            </h3>
            <p className="mt-1.5 text-sm text-[#5A5C56] leading-relaxed">
              Book ready-to-buy service packages with locked deliverables,
              instant slot conflict checks, and transparent INR pricing.
            </p>
            <p className="mt-4 text-xs font-bold text-[#38765A]">
              Browse {services.length} Service Packages →
            </p>
          </Card>

          <Card hoverable onClick={() => onNavigate('/tasks')}>
            <Badge variant="info" className="mb-3">
              Engine 2 · Tasks
            </Badge>
            <h3 className="text-lg font-bold text-[#242521]">
              Custom Tasks &amp; Quotations
            </h3>
            <p className="mt-1.5 text-sm text-[#5A5C56] leading-relaxed">
              Post a custom digital or physical requirement in 5 steps and
              compare transparent quotations from verified local &amp; remote talent.
            </p>
            <p className="mt-4 text-xs font-bold text-[#38765A]">
              Explore {tasks.length} Active Tasks →
            </p>
          </Card>

          <Card hoverable onClick={() => onNavigate('/business')}>
            <Badge variant="warning" className="mb-3">
              Engine 3 · B2B Shifts
            </Badge>
            <h3 className="text-lg font-bold text-[#242521]">
              Business Workforce &amp; Bulk Shifts
            </h3>
            <p className="mt-1.5 text-sm text-[#5A5C56] leading-relaxed">
              Deploy multi-worker retail, warehouse, and event ops rosters with
              batch shortlisting and GST-ready consolidated invoicing.
            </p>
            <p className="mt-4 text-xs font-bold text-[#38765A]">
              Open Enterprise Portal →
            </p>
          </Card>
        </div>
      </section>

      {/* Featured Services (Dynamically filtered by search/city) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#242521]">
              Featured Service Packages
            </h2>
            <p className="text-sm text-[#5A5C56]">
              Showing {filteredServices.length} verified packages
              {cityFilter !== 'ALL' ? ` in ${cityFilter}` : ''}.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onNavigate('/services')}
          >
            View All Services
          </Button>
        </div>

        {filteredServices.length === 0 ? (
          <Card surface="sand" className="text-center py-8">
            <p className="text-sm font-semibold text-[#242521]">
              No matching service packages for &ldquo;{searchQuery}&rdquo;.
            </p>
            <Button
              variant="outline"
              size="sm"
              className="mt-3"
              onClick={() => {
                setSearchQuery('');
                setCityFilter('ALL');
              }}
            >
              Clear Filters
            </Button>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredServices.slice(0, 3).map((svc) => (
              <ServiceListCard
                key={svc.id}
                service={svc}
                onBook={(selected) => setBookingService(selected)}
                onViewWorker={(slug) => onNavigate(`/p/${slug}`)}
              />
            ))}
          </div>
        )}
      </section>

      {/* Verified Professionals */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#242521]">
              Verified Indian Talent
            </h2>
            <p className="text-sm text-[#5A5C56]">
              Live availability synced directly with each worker&apos;s command
              center.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onNavigate('/workers')}
          >
            Find Professionals
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredWorkers.map((worker) => {
            const profile = worker.workerProfile;
            if (!profile) return null;
            return (
              <Card
                key={worker.id}
                hoverable
                onClick={() => onNavigate(`/p/${profile.slug}`)}
                className="flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <Avatar
                      src={worker.avatarUrl}
                      name={worker.name}
                      size="lg"
                      isOnline={profile.availability.isOnline}
                    />
                    <Badge
                      variant={
                        profile.availability.isOnline ? 'success' : 'neutral'
                      }
                      dot
                    >
                      {profile.availability.isOnline ? 'Online' : 'Paused'}
                    </Badge>
                  </div>

                  <h3 className="mt-3 text-base font-bold text-[#242521]">
                    {worker.name}
                  </h3>
                  <p className="text-xs font-semibold text-[#38765A] line-clamp-1">
                    {profile.headline}
                  </p>

                  <div className="mt-2 flex items-center gap-2 text-xs text-[#5A5C56]">
                    <span className="inline-flex items-center gap-1 font-bold text-[#242521]">
                      <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                      {profile.rating.toFixed(2)}
                    </span>
                    <span>({profile.reviewCount})</span>
                    <span>·</span>
                    <span>{profile.city}</span>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1">
                    {profile.skills.slice(0, 3).map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md bg-[#FAF9F6] border border-[#E2DED4] px-2 py-0.5 text-[11px] text-[#5A5C56]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[#E2DED4] flex items-center justify-between text-xs">
                  <span className="font-extrabold text-[#242521]">
                    {formatINR(profile.hourlyRateInr)}/hr
                  </span>
                  <span className="font-semibold text-[#38765A]">
                    View Profile →
                  </span>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Active Tasks & Worker Protection Charter */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-[#242521]">
              Live Marketplace Tasks
            </h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => onNavigate('/tasks')}
            >
              Browse All Tasks →
            </Button>
          </div>
          <div className="space-y-3">
            {openTasks.map((task) => (
              <Card
                key={task.id}
                hoverable
                onClick={() => onNavigate('/tasks')}
                padding="sm"
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <Badge
                      variant={task.isBusinessShift ? 'warning' : 'brand'}
                      icon={
                        task.isBusinessShift ? (
                          <Building2 className="h-3 w-3" />
                        ) : (
                          <Briefcase className="h-3 w-3" />
                        )
                      }
                    >
                      {task.isBusinessShift ? 'B2B Shift' : task.categoryName}
                    </Badge>
                    <Badge variant="neutral">{task.city}</Badge>
                  </div>
                  <h3 className="text-sm font-bold text-[#242521]">
                    {task.title}
                  </h3>
                  <p className="text-xs text-[#5A5C56]">
                    Posted by {task.customerName} · {task.headcountRequired}{' '}
                    worker{task.headcountRequired > 1 ? 's' : ''} needed
                  </p>
                </div>
                <div className="sm:text-right shrink-0">
                  <p className="text-base font-extrabold text-[#242521]">
                    {formatINR(task.budgetInr)}
                  </p>
                  <p className="text-[11px] text-[#38765A] font-semibold">
                    {task.budgetType.replace('_', ' ')}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Worker Protection Charter Callout */}
        <Card surface="tint" className="flex flex-col justify-between space-y-4">
          <div className="space-y-3">
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#38765A] text-white">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-extrabold text-[#242521]">
              HIREME Worker Protection Charter
            </h3>
            <ul className="space-y-2 text-xs text-[#244E3B]">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#38765A] shrink-0" />
                <span>
                  <strong>₹0 Application Fee:</strong> Workers never pay to
                  quote or apply to tasks.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#38765A] shrink-0" />
                <span>
                  <strong>Transparent 10% Fee:</strong> Deducted only when
                  customer approves escrow release.
                </span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#38765A] shrink-0" />
                <span>
                  <strong>Address Privacy Guard:</strong> Street addresses stay
                  hidden until booking confirmation.
                </span>
              </li>
            </ul>
          </div>

          <Button
            fullWidth
            onClick={() => onNavigate('/onboarding/worker')}
            rightIcon={<ArrowRight className="h-4 w-4" />}
          >
            Become a Verified Worker
          </Button>
        </Card>
      </section>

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
