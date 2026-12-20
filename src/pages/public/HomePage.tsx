import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronsRight,
  Home,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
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
import { HeroWorkforceIllustration } from '../../assets/illustrations/HiremeIllustrations';

interface HomePageProps {
  onNavigate: (path: string, initialQuery?: string) => void;
}

const OPEN_SKILL_CHIPS = [
  'Excel & GST',
  'Home Cooking',
  'Figma Design',
  'Guitar Tutor',
  'Pet Sitting',
  'House Decluttering',
  'React Coding',
];

export const HomePage: React.FC<HomePageProps> = ({ onNavigate }) => {
  const { openAuthModal } = useAuth();
  const { users, services, tasks, reviews } = useMarketplace();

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
    <div className="space-y-16 pb-12">
      {/* Minimalist Hero Section with Custom Vector Illustration */}
      <section className="relative overflow-hidden border-b border-[#E2DED4] bg-gradient-to-b from-[#EBF3EF]/85 via-[#FAF9F6] to-[#FAF9F6]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 py-12 sm:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Column: Bold Typography & Open-Skill Search */}
            <div className="lg:col-span-7 space-y-6">
              <Badge
                variant="brand"
                icon={<Sparkles className="h-3.5 w-3.5" />}
              >
                India&apos;s Open Free-Time Workforce Marketplace
              </Badge>

              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-[#242521] leading-[1.12]">
                Your Time. Your Skills.{' '}
                <span className="text-[#38765A]">
                  Your Earning Opportunities.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-[#5A5C56] leading-relaxed max-w-xl">
                Have free hours? Offer any skill you enjoy—from Excel and UI
                design to home cooking, errands, and tutoring. Book verified
                talent across India with 100% escrow safety.
              </p>

              {/* Minimalist Search & Zone Bar */}
              <div className="rounded-full border border-[#E2DED4] bg-white p-2 shadow-soft flex flex-col sm:flex-row gap-2">
                <div className="flex-1 flex items-center gap-3 px-4 py-2">
                  <Search className="h-5 w-5 text-[#38765A] shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search any skill (e.g. Cooking, Excel, Guitar, Errands)..."
                    className="w-full text-base text-[#242521] placeholder:text-[#9CA3AF] focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-2 border-t sm:border-t-0 sm:border-l border-[#E2DED4] pt-2 sm:pt-0 sm:pl-3">
                  <MapPin className="h-4 w-4 text-[#38765A] ml-2 shrink-0" />
                  <select
                    value={cityFilter}
                    onChange={(e) =>
                      setCityFilter(e.target.value as 'ALL' | CityZone)
                    }
                    aria-label="Filter by city or remote"
                    className="bg-transparent text-sm font-bold text-[#242521] pr-2 py-2 focus:outline-none"
                  >
                    <option value="ALL">All India</option>
                    <option value="Remote">Remote</option>
                    <option value="Kolkata">Kolkata</option>
                    <option value="Bengaluru">Bengaluru</option>
                    <option value="Pune">Pune</option>
                  </select>
                  <Button
                    pill
                    size="md"
                    onClick={() => onNavigate('/services', searchQuery)}
                    rightIcon={<ArrowRight className="h-4 w-4" />}
                  >
                    Explore
                  </Button>
                </div>
              </div>

              {/* Open Skill Suggestion Pills */}
              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-xs font-bold text-[#5A5C56] mr-1">
                  Popular Skills:
                </span>
                {OPEN_SKILL_CHIPS.map((chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => setSearchQuery(chip)}
                    className="rounded-full border border-[#E2DED4] bg-white px-3 py-1 text-xs font-semibold text-[#242521] hover:border-[#38765A] hover:bg-[#EBF3EF] transition-colors"
                  >
                    {chip}
                  </button>
                ))}
              </div>
            </div>

            {/* Right Column: Minimalist Vector Illustration + Mockup 1 Highlight */}
            <div className="lg:col-span-5 flex flex-col items-center gap-4">
              <div className="w-full max-w-md rounded-3xl bg-white border border-[#E2DED4] p-4 shadow-soft">
                <HeroWorkforceIllustration />
              </div>

              {/* Mockup 1 Style "Get Started >>" Quick Pill */}
              <div className="w-full max-w-md rounded-full bg-[#38765A] p-2 flex items-center justify-between text-white shadow-md">
                <div className="pl-4">
                  <p className="text-xs font-bold">Ready to earn in your free time?</p>
                  <p className="text-[11px] text-[#EBF3EF]">₹0 joining &amp; bid fees</p>
                </div>
                <button
                  type="button"
                  onClick={openAuthModal}
                  className="rounded-full bg-white text-[#244E3B] px-5 py-2 text-xs font-extrabold hover:bg-[#EBF3EF] transition-colors flex items-center gap-1"
                >
                  <span>Get Started</span>
                  <ChevronsRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Three Unified Commercial Engines (Minimalist Cards) */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#38765A]">
              Three Engines · One Profile
            </p>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#242521]">
              How You Can Hire or Earn
            </h2>
          </div>
          <Button
            variant="ghost"
            size="sm"
            pill
            rightIcon={<ArrowRight className="h-4 w-4" />}
            onClick={() => onNavigate('/how-it-works')}
          >
            How It Works
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <Card hoverable onClick={() => onNavigate('/services')}>
            <div className="h-11 w-11 rounded-2xl bg-[#EBF3EF] text-[#38765A] flex items-center justify-center mb-3">
              <Home className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-extrabold text-[#242521]">
              Packaged Services
            </h3>
            <p className="mt-1.5 text-sm text-[#5A5C56] leading-relaxed">
              Book ready-to-deliver packages with locked scope, clear INR pricing,
              and instant slot confirmation.
            </p>
            <p className="mt-4 text-xs font-bold text-[#38765A]">
              Browse {services.length} Packages →
            </p>
          </Card>

          <Card hoverable onClick={() => onNavigate('/tasks')}>
            <div className="h-11 w-11 rounded-2xl bg-amber-100 text-[#D97706] flex items-center justify-center mb-3">
              <Briefcase className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-extrabold text-[#242521]">
              Custom Tasks &amp; Bids
            </h3>
            <p className="mt-1.5 text-sm text-[#5A5C56] leading-relaxed">
              Post any requirement in minutes. Verified talent applies with
              custom quotes and ₹0 bidding fees.
            </p>
            <p className="mt-4 text-xs font-bold text-[#38765A]">
              View {tasks.length} Open Tasks →
            </p>
          </Card>

          <Card hoverable onClick={() => onNavigate('/business')}>
            <div className="h-11 w-11 rounded-2xl bg-blue-100 text-[#2563EB] flex items-center justify-center mb-3">
              <Building2 className="h-5 w-5" />
            </div>
            <h3 className="text-lg font-extrabold text-[#242521]">
              B2B Workforce Shifts
            </h3>
            <p className="mt-1.5 text-sm text-[#5A5C56] leading-relaxed">
              Deploy multi-worker teams for warehouse, event, and retail floor
              shifts with consolidated GST invoicing.
            </p>
            <p className="mt-4 text-xs font-bold text-[#38765A]">
              Open Business Portal →
            </p>
          </Card>
        </div>
      </section>

      {/* Featured Services */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-center justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#242521]">
              Popular Service Packages
            </h2>
            <p className="text-sm text-[#5A5C56] mt-0.5">
              Fixed deliverables protected by HIREME milestone escrow.
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            pill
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
              pill
              className="mt-3"
              onClick={() => {
                setSearchQuery('');
                setCityFilter('ALL');
              }}
            >
              Clear Search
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
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#242521]">
              Top Verified Professionals
            </h2>
            <p className="text-sm text-[#5A5C56] mt-0.5">
              Live availability synced directly with each specialist&apos;s
              command center.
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
                className="flex flex-col justify-between gap-4"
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
                        <h3 className="text-base font-bold text-[#242521]">
                          {worker.name}
                        </h3>
                        <p className="text-xs font-semibold text-[#38765A] line-clamp-1">
                          {profile.headline}
                        </p>
                      </div>
                    </div>

                    <Badge
                      variant={
                        profile.availability.isOnline ? 'success' : 'neutral'
                      }
                      dot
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

                {/* Mockup 4 Signature Dark Pill Rate + Favorite Star */}
                <div className="pt-3 border-t border-[#E2DED4] flex items-center justify-between">
                  <span className="rounded-full bg-[#242521] text-white px-3.5 py-1 text-xs font-extrabold">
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
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#242521]">
            People Talk About Us
          </h2>
          <p className="text-sm text-[#5A5C56] mt-1">
            Real feedback locked to completed HIREME escrow settlements.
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
                <p className="text-base text-[#242521] italic max-w-md mx-auto leading-relaxed">
                  &ldquo;{rev.comment}&rdquo;
                </p>
                <div>
                  <p className="text-sm font-bold text-[#242521]">
                    {rev.customerName}
                  </p>
                  <p className="text-xs text-[#38765A] font-semibold">
                    Hired {reviewedWorker?.name ?? 'HIREME Specialist'} ·{' '}
                    {rev.rating.toFixed(1)}★ Verified
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Live Tasks & Worker Protection Charter */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-extrabold text-[#242521]">
              Live Community Tasks
            </h2>
            <Button
              variant="ghost"
              size="sm"
              pill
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
            <div className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#38765A] text-white">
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
