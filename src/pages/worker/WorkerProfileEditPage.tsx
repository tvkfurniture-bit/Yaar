import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  GraduationCap,
  ImagePlus,
  Languages,
  PlusCircle,
  Save,
  ShieldCheck,
  UserCog,
} from 'lucide-react';
import { CityZone, PortfolioItem, WorkMode } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useMarketplace } from '../../context/MarketplaceContext';
import { Badge, getVerificationBadgeMeta } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Modal } from '../../components/common/Modal';

interface WorkerProfileEditPageProps {
  onNavigate: (path: string) => void;
}

export const WorkerProfileEditPage: React.FC<WorkerProfileEditPageProps> = ({
  onNavigate,
}) => {
  const { currentUser } = useAuth();
  const {
    users,
    updateWorkerProfile,
    updateWorkerNotificationPrefs,
    addPortfolioItem,
  } = useMarketplace();

  // Resolve active worker profile
  const worker = useMemo(() => {
    if (currentUser?.workerProfile) return currentUser;
    return users.find((u) => u.id === 'user-priya') ?? users[0];
  }, [currentUser, users]);

  const profile = worker?.workerProfile;

  // Local form state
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

  // Notification prefs state
  const [instantAlerts, setInstantAlerts] = useState(
    profile?.notificationPrefs.instantTaskAlerts ?? true
  );
  const [bookingReminders, setBookingReminders] = useState(
    profile?.notificationPrefs.bookingReminders ?? true
  );
  const [payoutNotifs, setPayoutNotifs] = useState(
    profile?.notificationPrefs.payoutNotifications ?? true
  );

  // Add Portfolio Modal state
  const [portfolioModalOpen, setPortfolioModalOpen] = useState(false);
  const [portTitle, setPortTitle] = useState('');
  const [portCategory, setPortCategory] = useState('Data Entry & Clean-up');
  const [portSummary, setPortSummary] = useState('');
  const [portImageUrl, setPortImageUrl] = useState('');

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
      },
    });

    updateWorkerNotificationPrefs(worker.id, {
      instantTaskAlerts: instantAlerts,
      bookingReminders,
      payoutNotifications: payoutNotifs,
    });
  };

  const handleAddPortfolio = (e: React.FormEvent) => {
    e.preventDefault();
    if (!portTitle.trim() || !portSummary.trim()) return;

    addPortfolioItem(worker.id, {
      title: portTitle.trim(),
      category: portCategory,
      summary: portSummary.trim(),
      imageUrl:
        portImageUrl.trim() ||
        'https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=600&q=80',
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
              Profile, Identity &amp; Credentials
            </h1>
            <Badge variant={verification.variant} icon={<ShieldCheck className="h-3 w-3" />}>
              {verification.label}
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-[#5A5C56] mt-0.5">
            Your single verified identity powering service packages, task bids, and public showcases.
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

      <form onSubmit={handleSaveProfile} className="space-y-6">
        {/* Core Identity Card */}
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
          </div>
        </Card>

        {/* Credentials & Rates */}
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

        {/* Worker Protection Charter Preferences */}
        <Card surface="tint" className="space-y-4">
          <div className="flex items-center gap-2 border-b border-[#38765A]/20 pb-3">
            <ShieldCheck className="h-4 w-4 text-[#38765A]" />
            <h2 className="text-base font-bold text-[#244E3B]">
              Worker Protection Charter Preferences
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
              <p className="text-[11px] text-[#244E3B] mt-1">
                Used solely for physical on-site check-in safety triggers. Kept private from clients.
              </p>
            </div>

            <div className="space-y-2 pt-2">
              <label className="flex items-center gap-2 text-xs font-semibold text-[#242521] cursor-pointer">
                <input
                  type="checkbox"
                  checked={instantAlerts}
                  onChange={(e) => setInstantAlerts(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#38765A]"
                />
                <span>Instant alerts for high-matching tasks in my city</span>
              </label>

              <label className="flex items-center gap-2 text-xs font-semibold text-[#242521] cursor-pointer">
                <input
                  type="checkbox"
                  checked={bookingReminders}
                  onChange={(e) => setBookingReminders(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#38765A]"
                />
                <span>Automated calendar slot &amp; upcoming booking reminders</span>
              </label>

              <label className="flex items-center gap-2 text-xs font-semibold text-[#242521] cursor-pointer">
                <input
                  type="checkbox"
                  checked={payoutNotifs}
                  onChange={(e) => setPayoutNotifs(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#38765A]"
                />
                <span>Escrow milestone release &amp; ledger credit notifications</span>
              </label>
            </div>
          </div>
        </Card>

        {/* Save Bar */}
        <div className="flex justify-end gap-3 pt-2">
          <Button
            type="submit"
            leftIcon={<Save className="h-4 w-4" />}
          >
            Save All Profile Changes
          </Button>
        </div>
      </form>

      {/* Portfolio Items Manager */}
      <Card className="space-y-4">
        <div className="flex items-center justify-between border-b border-[#E2DED4] pb-3">
          <div className="flex items-center gap-2">
            <Award className="h-4 w-4 text-[#38765A]" />
            <h2 className="text-base font-bold text-[#242521]">
              Portfolio Evidence Items ({profile.portfolio.length})
            </h2>
          </div>
          <Button
            size="sm"
            leftIcon={<PlusCircle className="h-3.5 w-3.5" />}
            onClick={() => setPortfolioModalOpen(true)}
          >
            Add Work Evidence
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {profile.portfolio.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-[#E2DED4] p-3 space-y-1.5 bg-[#FAF9F6]"
            >
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-[#38765A]">{item.category}</span>
                {item.verifiedByPlatform ? (
                  <Badge variant="info" icon={<CheckCircle2 className="h-3 w-3" />}>
                    Platform Verified
                  </Badge>
                ) : (
                  <Badge variant="neutral">Self Uploaded</Badge>
                )}
              </div>
              <h3 className="text-sm font-bold text-[#242521]">{item.title}</h3>
              <p className="text-xs text-[#5A5C56] leading-relaxed line-clamp-2">
                {item.summary}
              </p>
            </div>
          ))}
        </div>
      </Card>

      {/* Add Portfolio Modal */}
      <Modal
        isOpen={portfolioModalOpen}
        onClose={() => setPortfolioModalOpen(false)}
        title="Add Portfolio Work Sample"
        subtitle="Showcase verified work artifacts to increase quotation win-rate."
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
              placeholder="e.g. 5,000-Row Tally GST Cleaning or D2C Wireframe"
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
              placeholder="Explain the client requirement, toolstack used, and measurable outcome..."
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
              placeholder="https://..."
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
