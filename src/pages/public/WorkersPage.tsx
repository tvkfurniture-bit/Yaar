import React, { useMemo, useState } from 'react';
import { Clock, MapPin, Search, ShieldCheck, Star } from 'lucide-react';
import { CityZone, WorkMode } from '../../types';
import { useMarketplace } from '../../context/MarketplaceContext';
import { formatINR } from '../../utils/currency';
import { Avatar } from '../../components/common/Avatar';
import {
  Badge,
  getVerificationBadgeMeta,
} from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';

interface WorkersPageProps {
  onNavigate: (path: string) => void;
}

export const WorkersPage: React.FC<WorkersPageProps> = ({ onNavigate }) => {
  const { users } = useMarketplace();

  const [query, setQuery] = useState('');
  const [cityFilter, setCityFilter] = useState<'ALL' | CityZone>('ALL');
  const [modeFilter, setModeFilter] = useState<'ALL' | WorkMode>('ALL');
  const [onlineOnly, setOnlineOnly] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [maxHourlyRate, setMaxHourlyRate] = useState<number>(2000);
  const [favorites, setFavorites] = useState<Record<string, boolean>>({
    'user-priya': true,
  });

  const toggleFavorite = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setFavorites((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredWorkers = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users
      .filter((u) => u.role === 'WORKER' && !u.suspended && u.workerProfile)
      .filter((u) => (cityFilter === 'ALL' ? true : u.city === cityFilter))
      .filter((u) => {
        if (modeFilter === 'ALL') return true;
        const mode = u.workerProfile?.availability.mode;
        return mode === modeFilter || mode === 'HYBRID';
      })
      .filter((u) =>
        onlineOnly ? Boolean(u.workerProfile?.availability.isOnline) : true
      )
      .filter((u) => (savedOnly ? Boolean(favorites[u.id]) : true))
      .filter(
        (u) => (u.workerProfile?.hourlyRateInr ?? 0) <= maxHourlyRate
      )
      .filter((u) => {
        if (!q) return true;
        const p = u.workerProfile;
        if (!p) return false;
        return (
          u.name.toLowerCase().includes(q) ||
          p.headline.toLowerCase().includes(q) ||
          p.bio.toLowerCase().includes(q) ||
          p.skills.some((s) => s.toLowerCase().includes(q)) ||
          p.languages.some((l) => l.toLowerCase().includes(q))
        );
      });
  }, [
    users,
    query,
    cityFilter,
    modeFilter,
    onlineOnly,
    savedOnly,
    favorites,
    maxHourlyRate,
  ]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Badge variant="brand" className="mb-2">
            Verified Talent Directory
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#242521]">
            Find Verified Professionals
          </h1>
          <p className="text-sm text-[#5A5C56] mt-1">
            Discover background-checked students, specialists, and local experts
            across India.
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          pill
          onClick={() => onNavigate('/onboarding/worker')}
        >
          Join as a Professional →
        </Button>
      </div>

      {/* Filters */}
      <Card padding="md" className="space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="md:col-span-2 flex items-center gap-2 rounded-full border border-[#E2DED4] bg-[#FAF9F6] px-4 py-2">
            <Search className="h-4 w-4 text-[#38765A] shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, skill, or language (e.g. Excel, Bengali, Figma)..."
              className="w-full bg-transparent text-sm text-[#242521] focus:outline-none"
            />
          </div>

          <select
            value={cityFilter}
            onChange={(e) =>
              setCityFilter(e.target.value as 'ALL' | CityZone)
            }
            aria-label="Filter by city"
            className="rounded-xl border border-[#E2DED4] bg-white px-3 py-2 text-sm font-medium text-[#242521]"
          >
            <option value="ALL">All Cities</option>
            <option value="Kolkata">Kolkata</option>
            <option value="Bengaluru">Bengaluru</option>
            <option value="Pune">Pune</option>
          </select>

          <select
            value={modeFilter}
            onChange={(e) =>
              setModeFilter(e.target.value as 'ALL' | WorkMode)
            }
            aria-label="Filter by work mode"
            className="rounded-xl border border-[#E2DED4] bg-white px-3 py-2 text-sm font-medium text-[#242521]"
          >
            <option value="ALL">Remote &amp; On-site</option>
            <option value="REMOTE">Remote Ready</option>
            <option value="ONSITE">On-site Local</option>
            <option value="HYBRID">Hybrid</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E2DED4]">
          <div className="flex flex-wrap items-center gap-4">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#242521] cursor-pointer">
              <input
                type="checkbox"
                checked={onlineOnly}
                onChange={(e) => setOnlineOnly(e.target.checked)}
                className="h-4 w-4 rounded border-[#E2DED4] accent-[#38765A]"
              />
              <span>Online Only</span>
            </label>

            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#242521] cursor-pointer">
              <input
                type="checkbox"
                checked={savedOnly}
                onChange={(e) => setSavedOnly(e.target.checked)}
                className="h-4 w-4 rounded border-[#E2DED4] accent-[#38765A]"
              />
              <span>Saved Bookmarks</span>
            </label>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="font-semibold text-[#5A5C56]">
              Max Hourly Rate:
            </span>
            <select
              value={maxHourlyRate}
              onChange={(e) => setMaxHourlyRate(Number(e.target.value))}
              className="rounded-lg border border-[#E2DED4] bg-white px-2.5 py-1 text-xs font-semibold text-[#242521]"
            >
              <option value={2000}>All Rates</option>
              <option value={850}>Up to ₹850/hr</option>
              <option value={400}>Up to ₹400/hr</option>
            </select>
          </div>
        </div>
      </Card>

      {/* Mockup 4 "People" Talent Cards Grid */}
      {filteredWorkers.length === 0 ? (
        <Card surface="sand" className="text-center py-12 space-y-3">
          <p className="text-base font-bold text-[#242521]">
            No professionals match your filters.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setQuery('');
              setCityFilter('ALL');
              setModeFilter('ALL');
              setOnlineOnly(false);
              setSavedOnly(false);
              setMaxHourlyRate(2000);
            }}
          >
            Reset Filters
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredWorkers.map((worker) => {
            const p = worker.workerProfile;
            if (!p) return null;
            const verification = getVerificationBadgeMeta(p.verificationTier);
            const isFav = Boolean(favorites[worker.id]);

            return (
              <Card
                key={worker.id}
                hoverable
                onClick={() => onNavigate(`/p/${p.slug}`)}
                className="flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3.5">
                      <Avatar
                        src={worker.avatarUrl}
                        name={worker.name}
                        size="lg"
                        isOnline={p.availability.isOnline}
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h2 className="text-base font-bold text-[#242521]">
                            {worker.name}
                          </h2>
                          <Badge
                            variant={verification.variant}
                            icon={<ShieldCheck className="h-3 w-3" />}
                          >
                            {verification.label}
                          </Badge>
                        </div>
                        <p className="text-xs font-semibold text-[#38765A] mt-0.5">
                          {p.headline}
                        </p>
                        <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#5A5C56]">
                          <span className="inline-flex items-center gap-1 font-bold text-[#242521]">
                            <Star className="h-3.5 w-3.5 fill-[#F59E0B] text-[#F59E0B]" />
                            {p.rating.toFixed(2)} ({p.reviewCount})
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5 text-[#38765A]" />
                            {p.city} · {p.availability.mode}
                          </span>
                        </div>
                      </div>
                    </div>

                    <Badge
                      variant={p.availability.isOnline ? 'success' : 'neutral'}
                      dot
                    >
                      {p.availability.isOnline ? 'Online' : 'Paused'}
                    </Badge>
                  </div>

                  <p className="text-xs text-[#5A5C56] line-clamp-2 leading-relaxed">
                    {p.bio}
                  </p>

                  <div className="flex flex-wrap gap-1.5">
                    {p.skills.slice(0, 5).map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md bg-[#FAF9F6] border border-[#E2DED4] px-2 py-0.5 text-[11px] font-medium text-[#242521]"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Mockup 4 Bottom Row: Dark Pill Rate + Response Time + Star Bookmark */}
                <div className="pt-3 border-t border-[#E2DED4] flex items-center justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="rounded-full bg-[#242521] text-white px-3.5 py-1.5 text-xs font-bold">
                      {formatINR(p.hourlyRateInr)}{' '}
                      <span className="font-normal text-white/75">/hour</span>
                    </span>
                    <span className="hidden sm:inline-flex items-center gap-1 text-xs text-[#5A5C56]">
                      <Clock className="h-3.5 w-3.5 text-[#38765A]" />
                      {p.responseTimeLabel}
                    </span>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-bold text-[#38765A]">
                      View Profile →
                    </span>
                    <button
                      type="button"
                      onClick={(e) => toggleFavorite(e, worker.id)}
                      aria-label="Save professional"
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
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
