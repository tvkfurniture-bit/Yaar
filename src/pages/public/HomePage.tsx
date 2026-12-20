import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronsRight,
  Code2,
  FileSpreadsheet,
  GraduationCap,
  Home,
  MapPin,
  Palette,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  Wrench,
} from 'lucide-react';
import { Booking, CityZone, ServicePackage } from '../../types';
import { useAuth } from '../../context/AuthContext';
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

function getCategoryIcon(iconName: string): React.ReactNode {
  switch (iconName) {
    case 'FileSpreadsheet':
      return <FileSpreadsheet className="h-5 w-5" />;
    case 'Palette':
      return <Palette className="h-5 w-5" />;
    case 'Code2':
      return <Code2 className="h-5 w-5" />;
    case 'GraduationCap':
      return <GraduationCap className="h-5 w-5" />;
    case 'Home':
      return <Home className="h-5 w-5" />;
    case 'Wrench':
      return <Wrench className="h-5 w-5" />;
    default:
      return <Briefcase className="h-5 w-5" />;
  }
}

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const { openAuthModal } = useAuth();
  const { users, services, tasks, categories, reviews } = useMarketplace();

  const [searchQuery, setSearchQuery] = useState('');
  const [cityFilter, setCityFilter] = useState<'ALL' | CityZone>('ALL');
  const [favoriteIds, setFavoriteIds] = useState<Record<string, boolean>>({
    'user-priya': true,
  });
  const [bookingService, setBookingService] = useState<ServicePackage | null>(
    null
  );
  const [pendingEscrowBooking, setPendingEscrowBooking] =
    useState<Booking | null>(null);

  const workers = useMemo(
    () =>
      users.filter((u) => u.role === 'WORKER' && !u.suspended && u.workerProfile),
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

  const toggleFavorite = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setFavoriteIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-14 pb-10">
      {/* 2-Column Hero Section (Inspired by Mockup 1 & Mockup 3) */}
      <section className="relative overflow-hidden border-b border-[#E2DED4] bg-gradient-to-b from-[#EBF3EF]/85 via-[#FAF9F6] to-[#FAF9F6]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-10 sm:py-14">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Hero Column */}
            <div className="lg:col-span-7 space-y-5">
              <Badge
                variant="brand"
                icon={<Sparkles className="h-3.5 w-3.5" />}
              >
                India&apos;s Unified Three-Engine Workforce Marketplace
              </Badge>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#242521] leading-[1.12]">
                Your Time. Your Skills.{' '}
                <span className="text-[#38765A]">
                  Your Earning Opportunities.
                </span>
              </h1>

              <p className="text-base text-[#5A5C56] leading-relaxed max-w-xl">
                Book verified professionals for remote digital sprints across
                India or trusted on-site specialists in{' '}
                <strong className="text-[#242521]">
                  Kolkata, Bengaluru &amp; Pune
                </strong>
                —backed by milestone escrow and a ₹0 worker application fee.
              </p>

              {/* Live Search & Zone Filter */}
              <div className="rounded-2xl border border-[#E2DED4] bg-white p-2 shadow-soft flex flex-col sm:flex-row gap-2">
                <div className="flex-1 flex items-center gap-2.5 px-3 py-2">
                  <Search className="h-4 w-4 text-[#38765A] shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search Excel clean-up, Figma, Home organizing..."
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
                    pill
                    onClick={() => onNavigate('/services', searchQuery)}
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    Explore
                  </Button>
                </div>
              </div>

              {/* Visual Category Icon Tiles (Mockup 1 & Mockup 3 style) */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#242521]">Categories</span>
                  <button
                    type="button"
                    onClick={() => onNavigate('/services')}
                    className="font-semibold text-[#38765A] hover:underline"
                  >
                    View All →
                  </button>
                </div>
                <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
                  {categories
                    .filter((c) => c.active)
                    .slice(0, 6)
                    .map((cat, idx) => {
                      const active = searchQuery
                        .toLowerCase()
                        .includes(cat.name.split(' ')[0].toLowerCase());
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => setSearchQuery(cat.name.split(' ')[0])}
                          className={[
                            'rounded-2xl border p-2.5 flex flex-col items-center text-center gap-1.5 transition-all',
                            active || idx === 0
                              ? 'bg-[#38765A] border-[#38765A] text-white shadow-sm'
                              : 'bg-white border-[#E2DED4] text-[#242521] hover:border-[#38765A]',
                          ].join(' ')}
                        >
                          <div
                            className={[
                              'h-9 w-9 rounded-full flex items-center justify-center',
                              active || idx === 0
                                ? 'bg-white/20 text-white'
                                : 'bg-[#EBF3EF] text-[#38765A]',
                            ].join(' ')}
                          >
                            {getCategoryIcon(cat.iconName)}
                          </div>
                          <span className="text-[11px] font-semibold leading-tight line-clamp-1">
                            {cat.name.split(' ')[0]}
                          </span>
                        </button>
                      );
                    })}
                </div>
              </div>
            </div>

            {/* Right Hero Column — Mockup 1 Deep Forest Green Featured Card */}
            <div className="lg:col-span-5">
              <div className="rounded-3xl bg-[#38765A] text-white p-6 sm:p-7 shadow-xl space-y-6 relative overflow-hidden">
                <div className="absolute -top-12 -right-12 h-40 w-40 rounded-full bg-white/10" />
                <div className="flex items-center justify-between">
                  <span className="rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-[#EBF3EF]">
                    Verified India Network
                  </span>
                  <span className="rounded-full bg-[#F59E0B] text-[#242521] px-3 py-1 text-xs font-extrabold">
                    ₹0 Bid Fees
                  </span>
                </div>

                <div className="space-y-2">
                  <h2 className="text-2xl sm:text-3xl font-extrabold leading-tight">
                    Trusted Services at Your Fingertips
                  </h2>
                  <p className="text-xs sm:text-sm text-[#EBF3EF] leading-relaxed">
                    Book background-checked specialists for data clean-up, Figma
                    design, home organizing, and B2B shifts—protected by
                    milestone escrow.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-white/10 p-3">
                    <p className="text-xl font-extrabold">285+</p>
                    <p className="text-[11px] text-[#EBF3EF]">
                      Milestones Delivered
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/10 p-3">
                    <p className="text-xl font-extrabold">4.92★</p>
                    <p className="text-[11px] text-[#EBF3EF]">
                      Verified Client Rating
                    </p>
                  </div>
                </div>

                {/* Mockup 1 Signature "Get Started >>" Pill Bar */}
                <div className="rounded-full bg-white p-1.5 flex items-center justify-between shadow-md">
                  <button
                    type="button"
                    onClick={openAuthModal}
                    className="rounded-full bg-[#244E3B] text-white px-5 py-2.5 text-sm font-bold hover:bg-[#1b3a2c] transition-colors"
                  >
                    Get Started
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigate('/services')}
                    aria-label="Explore services"
                    className="pr-4 flex items-center gap-1 text-xs font-bold text-[#244E3B] hover:text-[#38765A]"
                  >
                    <span>Explore Services</span>
                    <ChevronsRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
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
            <div className="h-10 w-10 rounded-full bg-[#EBF3EF] text-[#38765A] flex items-center justify-center mb-3">
              <Home className="h-5 w-5" />
            </div>
            <Badge variant="brand" className="mb-2">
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
            <div className="h-10 w-10 rounded-full bg-amber-50 text-[#F59E0B] flex items-center justify-center mb-3">
              <Briefcase className="h-5 w-5" />
            </div>
            <Badge variant="info" className="mb-2">
              Engine 2 · Tasks
            </Badge>
            <h3 className="text-lg font-bold text-[#242521]">
              Custom Tasks &amp; Quotations
            </h3>
            <p className="mt-1.5 text-sm text-[#5A5C56] leading-relaxed">
              Post a custom digital or physical requirement in 5 steps and
              compare transparent quotations from verified talent.
            </p>
            <p className="mt-4 text-xs font-bold text-[#38765A]">
              Explore {tasks.length} Active Tasks →
            </p>
          </Card>

          <Card hoverable onClick={() => onNavigate('/business')}>
            <div className="h-10 w-10 rounded-full bg-blue-50 text-[#2563EB] flex items-center justify-center mb-3">
              <Building2 className="h-5 w-5" />
            </div>
            <Badge variant="warning" className="mb-2">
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

      {/* Featured Services */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#242521]">
              Popular Service Packages
            </h2>
            <p className="text-sm text-[#5A5C56]">
              Showing {filteredServices.length} verified packages
              {cityFilter !== 'ALL' ? ` in ${cityFilter}` : ''}.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            pill
            onClick={() => onNavigate('/services')}
          >
            View All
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

      {/* Verified Professionals (Mockup 4 "People" Card Design) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#242521]">
              Top Verified Professionals
            </h2>
            <p className="text-sm text-[#5A5C56]">
              Live availability synced directly with each worker&apos;s command
              center.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            pill
            onClick={() => onNavigate('/workers')}
          >
            Find People
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {filteredWorkers.map((worker) => {
            const profile = worker.workerProfile;
            if (!profile) return null;
            const isFav = Boolean(favoriteIds[worker.id]);

            return (
              <Card
                key={worker.id}
                hoverable
                onClick={() => onNavigate(`/p/${profile.slug}`)}
                className="flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <Avatar
                        src={worker.avatarUrl}
                        name={worker.name}
                        size="md"
                        isOnline={profile.availability.isOnline}
                      />
                      <div>
                        <h3 className="text-sm font-bold text-[#242521]">
                          {worker.name}
                        </h3>
                        <p className="text-[11px] font-semibold text-[#38765A] line-clamp-1">
                          {profile.headline}
                        </p>
                      </div>
                    </div>

                    <Badge
                      variant={
                        profile.availability.isOnline ? 'success' : 'neutral'
                      }
                    >
                      {profile.availability.isOnline ? 'Online' : 'Paused'}
                    </Badge>
                  </div>

                  <p className="mt-3 text-xs text-[#5A5C56] line-clamp-2 leading-relaxed">
                    {profile.bio}
                  </p>

                  <div className="mt-2.5 flex items-center gap-2 text-xs text-[#5A5C56]">
                    <span className="inline-flex items-center gap-1 font-bold text-[#242521]">
                      <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                      {profile.rating.toFixed(2)}
                    </span>
                    <span>({profile.reviewCount})</span>
                    <span>·</span>
                    <span>{profile.city}</span>
                  </div>
                </div>

                {/* Mockup 4 Signature Dark Pill Rate + Favorite Star Button */}
                <div className="mt-4 pt-3 border-t border-[#E2DED4] flex items-center justify-between">
                  <span className="rounded-full bg-[#242521] text-white px-3 py-1 text-xs font-bold">
                    {formatINR(profile.hourlyRateInr)}{' '}
                    <span className="font-normal text-white/75">/hr</span>
                  </span>
                  <button
                    type="button"
                    onClick={(e) => toggleFavorite(e, worker.id)}
                    aria-label="Bookmark professional"
                    className={[
                      'h-8 w-8 rounded-full border flex items-center justify-center transition-colors',
                      isFav
                        ? 'bg-[#EBF3EF] border-[#38765A] text-[#38765A]'
                        : 'bg-white border-[#E2DED4] text-[#5A5C56] hover:border-[#38765A]',
                    ].join(' ')}
                  >
                    <Star
                      className={`h-4 w-4 ${isFav ? 'fill-[#38765A]' : ''}`}
                    />
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Mockup 3 "People talk about us" Client Testimonials Strip */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center max-w-xl mx-auto mb-6">
          <h2 className="text-xl sm:text-2xl font-extrabold text-[#242521]">
            People Talk About Us
          </h2>
          <p className="text-xs sm:text-sm text-[#5A5C56] mt-1">
            Verified feedback locked to completed HIREME escrow bookings.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {reviews.slice(0, 2).map((rev) => {
            const reviewedWorker = users.find((u) => u.id === rev.workerId);
            return (
              <Card key={rev.id} className="text-center space-y-3 py-6">
                <div className="flex justify-center">
                  <Avatar name={rev.customerName} size="md" />
                </div>
                <p className="text-sm text-[#242521] italic max-w-md mx-auto leading-relaxed">
                  &ldquo;{rev.comment}&rdquo;
                </p>
                <div>
                  <p className="text-sm font-bold text-[#242521]">
                    {rev.customerName}
                  </p>
                  <p className="text-[11px] text-[#38765A] font-semibold">
                    Hired {reviewedWorker?.name ?? 'HIREME Specialist'} ·{' '}
                    {rev.rating.toFixed(1)}★ Verified
                  </p>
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
            pill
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
