import React, { useMemo, useState } from 'react';
import {
  Award,
  GraduationCap,
  PlusCircle,
  Save,
  ShieldCheck,
  Star,
  Trash2,
  UserCog,
} from 'lucide-react';
import { CityZone, WorkMode } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useMarketplace } from '../../context/MarketplaceContext';
import { formatShortDate } from '../../utils/date';
import { Badge, getVerificationBadgeMeta } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Modal } from '../../components/common/Modal';
import { Tabs } from '../../components/common/Tabs';
import { PortfolioGallery } from '../../components/profile/PortfolioGallery';

interface WorkerProfileEditPageProps {
  onNavigate: (path: string) => void;
}

type ProfileSectionTab = 'PROFILE' | 'PORTFOLIO' | 'REVIEWS';

export const WorkerProfileEditPage: React.FC<WorkerProfileEditPageProps> = ({
  onNavigate,
}) => {
  const { currentUser } = useAuth();
  const {
    users,
    reviews,
    updateWorkerProfile,
    updateWorkerNotificationPrefs,
    updateServiceRadius,
    addPortfolioItem,
    deletePortfolioItem,
  } = useMarketplace();

  const worker = useMemo(() => {
    if (currentUser?.workerProfile) return currentUser;
    return users.find((u) => u.id === 'user-priya') ?? users[0];
  }, [currentUser, users]);

  const profile = worker?.workerProfile;

  const [activeTab, setActiveTab] = useState<ProfileSectionTab>('PROFILE');

  const [headline, setHeadline] = useState(profile?.headline ?? '');
  const [bio, setBio] = useState(profile?.bio ?? '');
  const [city, setCity] = useState<CityZone>(profile?.city ?? 'Kolkata');
  const [education, setEducation] = useState(profile?.education ?? '');
  const [languagesRaw, setLanguagesRaw] = useState(
    profile?.languages.join(', ') ?? 'English, Hindi'
  );
  const [skillsRaw, setSkillsRaw] = useState(
    profile?.skills.join(', ') ?? 'Excel, Data Cleaning'
  );
  const [hourlyRate, setHourlyRate] = useState<number>(
    profile?.hourlyRateInr ?? 350
  );
  const [dayRate, setDayRate] = useState<number>(profile?.dayRateInr ?? 1800);
  const [emergencyContact, setEmergencyContact] = useState(
    profile?.charterEmergencyContact ?? ''
  );
  const [workMode, setWorkMode] = useState<WorkMode>(
    profile?.availability.mode ?? 'HYBRID'
  );
  const [serviceRadiusKm, setServiceRadiusKm] = useState<number>(
    profile?.availability.serviceRadiusKm ?? 12
  );

  const [instantAlerts, setInstantAlerts] = useState(
    profile?.notificationPrefs.instantTaskAlerts ?? true
  );
  const [bookingReminders, setBookingReminders] = useState(
    profile?.notificationPrefs.bookingReminders ?? true
  );
  const [payoutNotifs, setPayoutNotifs] = useState(
    profile?.notificationPrefs.payoutNotifications ?? true
  );

  const [portfolioModalOpen, setPortfolioModalOpen] = useState(false);
  const [portTitle, setPortTitle] = useState('');
  const [portCategory, setPortCategory] = useState('Data Entry & Clean-up');
  const [portSummary, setPortSummary] = useState('');
  const [portImageUrl, setPortImageUrl] = useState('');

  const myReviews = useMemo(
    () => (worker ? reviews.filter((r) => r.workerId === worker.id) : []),
    [reviews, worker]
  );

  const reviewMetrics = useMemo(() => {
    if (myReviews.length === 0) {
      return { comm: '5.0', punct: '5.0', qual: '5.0' };
    }
    const sum = myReviews.reduce(
      (acc, r) => ({
        comm: acc.comm + r.communicationScore,
        punct: acc.punct + r.punctualityScore,
        qual: acc.qual + r.qualityScore,
      }),
      { comm: 0, punct: 0, qual: 0 }
    );
    return {
      comm: (sum.comm / myReviews.length).toFixed(1),
      punct: (sum.punct / myReviews.length).toFixed(1),
      qual: (sum.qual / myReviews.length).toFixed(1),
    };
  }, [myReviews]);

  if (!worker || !profile) {
    return (
      <Card surface="sand" className="text-center py-12">
        <p className="text-base font-bold text-[#242521]">
          No worker profile active.
        </p>
      </Card>
    );
  }

  const verification = getVerificationBadgeMeta(profile.verificationTier);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const skills = skillsRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    const languages = languagesRaw
      .split(',')
      .map((l) => l.trim())
      .filter(Boolean);

    updateWorkerProfile(worker.id, {
      headline: headline.trim(),
      bio: bio.trim(),
      city,
      education: education.trim(),
      skills: skills.length > 0 ? skills : profile.skills,
      languages: languages.length > 0 ? languages : profile.languages,
      hourlyRateInr: Math.max(100, hourlyRate),
      dayRateInr: Math.max(500, dayRate),
      charterEmergencyContact: emergencyContact.trim(),
      availability: {
        ...profile.availability,
        mode: workMode,
        serviceRadiusKm,
      },
    });

    updateServiceRadius(worker.id, serviceRadiusKm);
    updateWorkerNotificationPrefs(worker.id, {
      instantTaskAlerts: instantAlerts,
      bookingReminders,
      payoutNotifications: payoutNotifs,
    });
  };

  const handleAddPortfolio = (e: React.FormEvent) => {
    e.preventDefault();
    if (!portTitle.trim() || !portSummary.trim()) return;

    const fallbackSvg = `data:image/svg+xml,${encodeURIComponent(
      `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 320'><rect width='600' height='320' fill='%23FAF9F6'/><rect x='24' y='24' width='552' height='272' rx='18' fill='%23FFFFFF' stroke='%23E2DED4' stroke-width='2'/><text x='48' y='120' fill='%23242521' font-family='sans-serif' font-weight='800' font-size='22'>${portTitle.trim().slice(0, 32)}</text><text x='48' y='160' fill='%2338765A' font-family='sans-serif' font-weight='700' font-size='14'>${portCategory}</text></svg>`
    )}`;

    addPortfolioItem(worker.id, {
      title: portTitle.trim(),
      category: portCategory,
      summary: portSummary.trim(),
      imageUrl: portImageUrl.trim() || fallbackSvg,
      verifiedByPlatform: false,
    });

    setPortTitle('');
    setPortSummary('');
    setPortImageUrl('');
    setPortfolioModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#242521]">
              Profile, Portfolio &amp; Reputation
            </h1>
            <Badge
              variant={verification.variant}
              icon={<ShieldCheck className="h-3 w-3" />}
            >
              {verification.label}
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-[#5A5C56] mt-0.5">
            Manage identity credentials, service radius, portfolio samples, and verified client ratings.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => onNavigate(`/p/${profile.slug}`)}
        >
          View Public Page →
        </Button>
      </div>

      <Tabs<ProfileSectionTab>
        activeTab={activeTab}
        onChange={setActiveTab}
        tabs={[
          { id: 'PROFILE', label: 'Profile & Settings' },
          {
            id: 'PORTFOLIO',
            label: 'Portfolio & Evidence',
            count: profile.portfolio.length,
          },
          {
            id: 'REVIEWS',
            label: 'Reviews & Reputation',
            count: myReviews.length,
          },
        ]}
      />

      {/* TAB 1: PROFILE & WORKER SETTINGS */}
      {activeTab === 'PROFILE' && (
        <form onSubmit={handleSaveProfile} className="space-y-6">
          <Card className="space-y-4">
            <div className="flex items-center gap-2 border-b border-[#E2DED4] pb-3">
              <UserCog className="h-4 w-4 text-[#38765A]" />
              <h2 className="text-base font-bold text-[#242521]">
                Professional Bio &amp; Positioning
              </h2>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                  Professional Headline
                </label>
                <input
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm text-[#242521] focus:border-[#38765A] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                  Bio &amp; Value Proposition
                </label>
                <textarea
                  rows={3}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm text-[#242521] focus:border-[#38765A] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                    Primary City Zone
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value as CityZone)}
                    className="w-full rounded-lg border border-[#E2DED4] bg-white px-3 py-2 text-sm text-[#242521]"
                  >
                    <option value="Kolkata">Kolkata</option>
                    <option value="Bengaluru">Bengaluru</option>
                    <option value="Pune">Pune</option>
                    <option value="Remote">Remote (Pan-India)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                    Work Mode Preference
                  </label>
                  <select
                    value={workMode}
                    onChange={(e) => setWorkMode(e.target.value as WorkMode)}
                    className="w-full rounded-lg border border-[#E2DED4] bg-white px-3 py-2 text-sm text-[#242521]"
                  >
                    <option value="HYBRID">Hybrid (Remote + On-site)</option>
                    <option value="REMOTE">Remote Only</option>
                    <option value="ONSITE">On-site Local Only</option>
                  </select>
                </div>
              </div>

              {/* Service Radius Slider */}
              <div className="rounded-xl border border-[#E2DED4] bg-[#FAF9F6] p-3.5 space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-[#242521]">
                    On-Site Travel Service Radius
                  </span>
                  <span className="font-extrabold text-[#38765A]">
                    {serviceRadiusKm} km around {city}
                  </span>
                </div>
                <input
                  type="range"
                  min={2}
                  max={40}
                  step={1}
                  value={serviceRadiusKm}
                  onChange={(e) => setServiceRadiusKm(Number(e.target.value))}
                  className="w-full accent-[#38765A]"
                />
              </div>
            </div>
          </Card>

          <Card className="space-y-4">
            <div className="flex items-center gap-2 border-b border-[#E2DED4] pb-3">
              <GraduationCap className="h-4 w-4 text-[#38765A]" />
              <h2 className="text-base font-bold text-[#242521]">
                Credentials, Skills &amp; Pricing
              </h2>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                    Education / Verified Degree
                  </label>
                  <input
                    type="text"
                    value={education}
                    onChange={(e) => setEducation(e.target.value)}
                    className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm text-[#242521]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                    Languages Spoken (comma separated)
                  </label>
                  <input
                    type="text"
                    value={languagesRaw}
                    onChange={(e) => setLanguagesRaw(e.target.value)}
                    className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm text-[#242521]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                  Verified Skill Tags (comma separated)
                </label>
                <input
                  type="text"
                  value={skillsRaw}
                  onChange={(e) => setSkillsRaw(e.target.value)}
                  className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm text-[#242521]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div>
                  <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                    Base Hourly Rate (₹ INR)
                  </label>
                  <input
                    type="number"
                    min={100}
                    step={50}
                    value={hourlyRate}
                    onChange={(e) => setHourlyRate(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm font-semibold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                    Full-Day Shift Rate (₹ INR)
                  </label>
                  <input
                    type="number"
                    min={500}
                    step={100}
                    value={dayRate}
                    onChange={(e) => setDayRate(Number(e.target.value))}
                    className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm font-semibold"
                  />
                </div>
              </div>
            </div>
          </Card>

          <Card surface="tint" className="space-y-4">
            <div className="flex items-center gap-2 border-b border-[#38765A]/20 pb-3">
              <ShieldCheck className="h-4 w-4 text-[#38765A]" />
              <h2 className="text-base font-bold text-[#244E3B]">
                Worker Settings &amp; Protection Charter
              </h2>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold uppercase text-[#244E3B] mb-1">
                  Emergency Assistance Trusted Contact
                </label>
                <input
                  type="text"
                  value={emergencyContact}
                  onChange={(e) => setEmergencyContact(e.target.value)}
                  placeholder="e.g. Parent or Spouse (+91 98*** **109)"
                  className="w-full rounded-lg border border-[#E2DED4] bg-white px-3 py-2 text-sm text-[#242521]"
                />
              </div>

              <div className="space-y-2 pt-2">
                <label className="flex items-center gap-2 text-xs font-semibold text-[#242521] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={instantAlerts}
                    onChange={(e) => setInstantAlerts(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#38765A]"
                  />
                  <span>Instant alerts for matching tasks in my city</span>
                </label>

                <label className="flex items-center gap-2 text-xs font-semibold text-[#242521] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={bookingReminders}
                    onChange={(e) => setBookingReminders(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#38765A]"
                  />
                  <span>Calendar slot &amp; upcoming booking reminders</span>
                </label>

                <label className="flex items-center gap-2 text-xs font-semibold text-[#242521] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={payoutNotifs}
                    onChange={(e) => setPayoutNotifs(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#38765A]"
                  />
                  <span>Escrow milestone release &amp; ledger notifications</span>
                </label>
              </div>
            </div>
          </Card>

          <div className="flex justify-end gap-3">
            <Button type="submit" leftIcon={<Save className="h-4 w-4" />}>
              Save All Profile &amp; Settings
            </Button>
          </div>
        </form>
      )}

      {/* TAB 2: PORTFOLIO & EVIDENCE */}
      {activeTab === 'PORTFOLIO' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between">
            <p className="text-xs text-[#5A5C56]">
              Platform-verified items are backed by completed HIREME bookings; self-uploaded samples can be added or removed anytime.
            </p>
            <Button
              size="sm"
              leftIcon={<PlusCircle className="h-4 w-4" />}
              onClick={() => setPortfolioModalOpen(true)}
            >
              Add Portfolio Sample
            </Button>
          </div>

          <PortfolioGallery items={profile.portfolio} />

          {profile.portfolio.length > 0 && (
            <Card className="space-y-2">
              <p className="text-xs font-bold uppercase text-[#5A5C56]">
                Manage Uploaded Entries
              </p>
              <div className="divide-y divide-[#E2DED4]">
                {profile.portfolio.map((item) => (
                  <div
                    key={item.id}
                    className="py-2 flex items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <span className="font-bold text-[#242521]">
                        {item.title}
                      </span>
                      <span className="text-[#5A5C56]"> · {item.category}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => deletePortfolioItem(worker.id, item.id)}
                      className="inline-flex items-center gap-1 text-[#EF4444] font-semibold hover:underline"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}

      {/* TAB 3: REVIEWS & REPUTATION */}
      {activeTab === 'REVIEWS' && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Card>
              <p className="text-xs font-bold uppercase text-[#5A5C56]">
                Overall Rating
              </p>
              <p className="mt-1 text-2xl font-extrabold text-[#242521] flex items-center gap-1">
                {profile.rating.toFixed(2)}
                <Star className="h-5 w-5 fill-[#F59E0B] text-[#F59E0B]" />
              </p>
              <p className="text-[11px] text-[#5A5C56]">
                {profile.reviewCount} total verified reviews
              </p>
            </Card>
            <Card>
              <p className="text-xs font-bold uppercase text-[#5A5C56]">
                Communication
              </p>
              <p className="mt-1 text-2xl font-extrabold text-[#38765A]">
                {reviewMetrics.comm} / 5
              </p>
            </Card>
            <Card>
              <p className="text-xs font-bold uppercase text-[#5A5C56]">
                Punctuality
              </p>
              <p className="mt-1 text-2xl font-extrabold text-[#38765A]">
                {reviewMetrics.punct} / 5
              </p>
            </Card>
            <Card>
              <p className="text-xs font-bold uppercase text-[#5A5C56]">
                Delivery Quality
              </p>
              <p className="mt-1 text-2xl font-extrabold text-[#38765A]">
                {reviewMetrics.qual} / 5
              </p>
            </Card>
          </div>

          {myReviews.length === 0 ? (
            <Card surface="sand" className="text-center py-10 text-xs text-[#5A5C56]">
              <Award className="h-8 w-8 mx-auto mb-2 text-[#5A5C56]" />
              Complete your next escrow booking to collect verified client reviews here.
            </Card>
          ) : (
            <div className="space-y-3">
              {myReviews.map((rev) => (
                <Card key={rev.id} className="space-y-2">
                  <div className="flex items-center justify-between">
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
                  <div className="flex flex-wrap gap-3 text-[11px] text-[#5A5C56]">
                    <span>Communication: {rev.communicationScore}/5</span>
                    <span>Punctuality: {rev.punctualityScore}/5</span>
                    <span>Quality: {rev.qualityScore}/5</span>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Add Portfolio Modal */}
      <Modal
        isOpen={portfolioModalOpen}
        onClose={() => setPortfolioModalOpen(false)}
        title="Add Portfolio Work Sample"
        subtitle="Showcase work artifacts to boost quotation acceptance."
        maxWidth="md"
      >
        <form onSubmit={handleAddPortfolio} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
              Sample Title
            </label>
            <input
              type="text"
              required
              value={portTitle}
              onChange={(e) => setPortTitle(e.target.value)}
              placeholder="e.g. 5,000-Row Tally GST Cleaning"
              className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
              Category
            </label>
            <input
              type="text"
              required
              value={portCategory}
              onChange={(e) => setPortCategory(e.target.value)}
              className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
              Deliverable Summary
            </label>
            <textarea
              rows={3}
              required
              value={portSummary}
              onChange={(e) => setPortSummary(e.target.value)}
              placeholder="Explain tools used and measurable outcome..."
              className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
              Cover Image URL (optional)
            </label>
            <input
              type="url"
              value={portImageUrl}
              onChange={(e) => setPortImageUrl(e.target.value)}
              placeholder="Leave blank for auto-generated showcase card"
              className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-[#E2DED4]">
            <Button
              type="button"
              variant="outline"
              onClick={() => setPortfolioModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Publish to Portfolio</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
