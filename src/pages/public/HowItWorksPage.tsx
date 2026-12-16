import React, { useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Building2,
  CheckCircle2,
  IndianRupee,
  Package,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { CityZone, WorkMode } from '../../types';
import { useMarketplace } from '../../context/MarketplaceContext';
import { useAuth } from '../../context/AuthContext';
import { calculateUnitEconomics, formatINR } from '../../utils/currency';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Tabs } from '../../components/common/Tabs';

interface HowItWorksPageProps {
  mode?: 'explainer' | 'onboarding';
  onNavigate: (path: string) => void;
}

type EngineTab = 'ENGINE_1' | 'ENGINE_2' | 'ENGINE_3';

const ENGINE_DETAILS: Record<
  EngineTab,
  {
    badge: string;
    title: string;
    summary: string;
    steps: string[];
    ctaLabel: string;
    ctaPath: string;
  }
> = {
  ENGINE_1: {
    badge: 'Engine 1 · Service Marketplace',
    title: 'Workers Publish Fixed Packages. Customers Book Directly.',
    summary:
      'Ideal for repeatable outcomes like Excel GST clean-ups, Figma landing pages, or full-day home organizing.',
    steps: [
      'Worker publishes service with fixed/hourly INR pricing & deliverables.',
      'Customer selects date & slot; Conflict Engine prevents double-booking.',
      'Scope locks and customer deposits funds into simulated escrow.',
      'Customer inspects uploaded deliverable and releases 90% net payout.',
    ],
    ctaLabel: 'Explore Service Packages',
    ctaPath: '/services',
  },
  ENGINE_2: {
    badge: 'Engine 2 · Task Marketplace',
    title: 'Customers Post Requirements. Professionals Quote With ₹0 Fee.',
    summary:
      'Built for custom digital projects or hyper-local tasks in Kolkata, Bengaluru, and Pune.',
    steps: [
      'Customer posts scope, timing, and INR budget in the 5-step wizard.',
      'Matching workers submit tailored quotations with ₹0 application fee.',
      'Customer compares quotes, ratings, and portfolios side-by-side.',
      'Accepted quote locks into a milestone escrow contract.',
    ],
    ctaLabel: 'Browse Open Tasks',
    ctaPath: '/tasks',
  },
  ENGINE_3: {
    badge: 'Engine 3 · Business Workforce',
    title: 'Enterprises Deploy Verified Multi-Worker Shifts & GST Billing.',
    summary:
      'Designed for retail festive rushes, warehouse audits, and corporate event registration desks.',
    steps: [
      'Business publishes multi-headcount shift roster (e.g. 4 workers × 2 days).',
      'Operations lead shortlists and dispatches verified local workers in batch.',
      'Workers log on-site safety check-ins via the Protection Charter.',
      'Consolidated GST-compliant master invoice generated automatically.',
    ],
    ctaLabel: 'Open B2B Workforce Portal',
    ctaPath: '/business',
  },
};

export const HowItWorksPage: React.FC<HowItWorksPageProps> = ({
  mode = 'explainer',
  onNavigate,
}) => {
  const { config, registerWorkerOnboarding } = useMarketplace();
  const { switchPersona } = useAuth();

  const [activeEngine, setActiveEngine] = useState<EngineTab>('ENGINE_1');
  const [simAmount, setSimAmount] = useState<number>(1000);

  // Onboarding wizard state
  const [wizardStep, setWizardStep] = useState<1 | 2 | 3>(1);
  const [name, setName] = useState('');
  const [city, setCity] = useState<CityZone>('Kolkata');
  const [workMode, setWorkMode] = useState<WorkMode>('HYBRID');
  const [headline, setHeadline] = useState('');
  const [skillsRaw, setSkillsRaw] = useState('Excel, Data Cleaning, Hindi');
  const [hourlyRate, setHourlyRate] = useState<number>(400);
  const [createdSlug, setCreatedSlug] = useState<string | null>(null);
  const [error, setError] = useState('');

  const econ = calculateUnitEconomics(simAmount, config.commissionRate);
  const details = ENGINE_DETAILS[activeEngine];

  const handleCompleteOnboarding = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2 || headline.trim().length < 5) {
      setError('Please enter your full name and a clear professional headline.');
      return;
    }
    const skills = skillsRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const created = registerWorkerOnboarding({
      name: name.trim(),
      city,
      headline: headline.trim(),
      skills: skills.length > 0 ? skills : ['General Operations'],
      hourlyRateInr: Math.max(150, hourlyRate),
      workMode,
    });

    setCreatedSlug(created.workerProfile?.slug ?? null);
    setWizardStep(3);
    setError('');
  };

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-10">
      {/* Header */}
      <div className="max-w-3xl space-y-2">
        <Badge variant="brand" icon={<Sparkles className="h-3.5 w-3.5" />}>
          {mode === 'onboarding'
            ? 'Progressive Worker Onboarding'
            : 'Platform Architecture & Economics'}
        </Badge>
        <h1 className="text-2xl sm:text-4xl font-extrabold text-[#242521]">
          {mode === 'onboarding'
            ? 'Start Earning With Your Time & Skills on HIREME'
            : 'How HIREME Connects Three Engines Under One Identity'}
        </h1>
        <p className="text-sm sm:text-base text-[#5A5C56]">
          Whether you are a college student offering data analysis remotely or a
          verified local specialist in Kolkata, Bengaluru, or Pune—your single
          HIREME profile powers services, task bids, and enterprise shifts.
        </p>
      </div>

      {/* Onboarding Wizard Section (highlighted at top when mode === 'onboarding') */}
      {mode === 'onboarding' && (
        <Card padding="lg" className="max-w-2xl space-y-5">
          <div className="flex items-center justify-between border-b border-[#E2DED4] pb-3">
            <div className="flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-[#38765A]" />
              <h2 className="text-lg font-bold text-[#242521]">
                Worker Onboarding · Step {wizardStep} of 3
              </h2>
            </div>
            <Badge variant="success">₹0 Joining &amp; Application Fee</Badge>
          </div>

          {wizardStep === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                  Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Anirban Chatterjee"
                  className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm"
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
                    className="w-full rounded-lg border border-[#E2DED4] bg-white px-3 py-2 text-sm"
                  >
                    <option value="Kolkata">Kolkata</option>
                    <option value="Bengaluru">Bengaluru</option>
                    <option value="Pune">Pune</option>
                    <option value="Remote">Remote (Pan-India)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                    Preferred Work Mode
                  </label>
                  <select
                    value={workMode}
                    onChange={(e) => setWorkMode(e.target.value as WorkMode)}
                    className="w-full rounded-lg border border-[#E2DED4] bg-white px-3 py-2 text-sm"
                  >
                    <option value="HYBRID">Hybrid (Remote + Local)</option>
                    <option value="REMOTE">Remote Only</option>
                    <option value="ONSITE">On-Site Local Only</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end">
                <Button
                  rightIcon={<ArrowRight className="h-4 w-4" />}
                  onClick={() => {
                    if (name.trim().length < 2) {
                      setError('Please enter your name to continue.');
                      return;
                    }
                    setError('');
                    setWizardStep(2);
                  }}
                >
                  Continue to Skills &amp; Rates
                </Button>
              </div>
              {error && (
                <p className="text-xs font-semibold text-[#EF4444]">{error}</p>
              )}
            </div>
          )}

          {wizardStep === 2 && (
            <form onSubmit={handleCompleteOnboarding} className="space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                  Professional Headline
                </label>
                <input
                  type="text"
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="e.g. Tally & GST Accountant / Event Coordinator"
                  className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                  Skills (comma separated)
                </label>
                <input
                  type="text"
                  value={skillsRaw}
                  onChange={(e) => setSkillsRaw(e.target.value)}
                  className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                  Hourly Base Rate (₹ INR)
                </label>
                <input
                  type="number"
                  min={150}
                  step={50}
                  value={hourlyRate}
                  onChange={(e) => setHourlyRate(Number(e.target.value))}
                  className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm font-semibold"
                />
              </div>

              {error && (
                <p className="text-xs font-semibold text-[#EF4444]">{error}</p>
              )}

              <div className="flex items-center justify-between pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setWizardStep(1)}
                >
                  Back
                </Button>
                <Button type="submit">
                  Publish Profile &amp; Queue KYC
                </Button>
              </div>
            </form>
          )}

          {wizardStep === 3 && (
            <div className="space-y-4 text-center py-4">
              <div className="h-12 w-12 rounded-full bg-emerald-50 text-[#10B981] flex items-center justify-center mx-auto">
                <CheckCircle2 className="h-7 w-7" />
              </div>
              <h3 className="text-xl font-extrabold text-[#242521]">
                Profile Live in Talent Directory!
              </h3>
              <p className="text-sm text-[#5A5C56] max-w-md mx-auto">
                Your worker profile is now discoverable and your masked KYC
                record has been queued for Admin verification.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                {createdSlug && (
                  <Button onClick={() => onNavigate(`/p/${createdSlug}`)}>
                    View Your Public Profile
                  </Button>
                )}
                <Button
                  variant="outline"
                  onClick={() => {
                    switchPersona('worker-priya');
                    onNavigate('/worker/dashboard');
                  }}
                >
                  Open Worker Dashboard
                </Button>
              </div>
            </div>
          )}
        </Card>
      )}

      {/* Interactive Three-Engine Explainer */}
      <div className="space-y-5">
        <Tabs<EngineTab>
          activeTab={activeEngine}
          onChange={setActiveEngine}
          tabs={[
            {
              id: 'ENGINE_1',
              label: 'Engine 1: Services',
              icon: <Package className="h-4 w-4" />,
            },
            {
              id: 'ENGINE_2',
              label: 'Engine 2: Tasks',
              icon: <Briefcase className="h-4 w-4" />,
            },
            {
              id: 'ENGINE_3',
              label: 'Engine 3: B2B Shifts',
              icon: <Building2 className="h-4 w-4" />,
            },
          ]}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card padding="lg" className="lg:col-span-2 space-y-5">
            <Badge variant="brand">{details.badge}</Badge>
            <h2 className="text-xl sm:text-2xl font-extrabold text-[#242521]">
              {details.title}
            </h2>
            <p className="text-sm text-[#5A5C56] leading-relaxed">
              {details.summary}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {details.steps.map((step, idx) => (
                <div
                  key={step}
                  className="rounded-xl border border-[#E2DED4] bg-[#FAF9F6] p-3.5 flex items-start gap-3"
                >
                  <span className="h-6 w-6 rounded-full bg-[#38765A] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </span>
                  <p className="text-xs font-medium text-[#242521] leading-relaxed">
                    {step}
                  </p>
                </div>
              ))}
            </div>

            <Button
              rightIcon={<ArrowRight className="h-4 w-4" />}
              onClick={() => onNavigate(details.ctaPath)}
            >
              {details.ctaLabel}
            </Button>
          </Card>

          {/* Interactive Unit Economics Calculator */}
          <Card surface="tint" padding="lg" className="space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#244E3B]">
              <IndianRupee className="h-4 w-4 text-[#38765A]" />
              Escrow Unit Economics Simulator
            </div>
            <p className="text-xs text-[#244E3B]">
              Slide or type any booking value in INR to see exact transparent
              escrow splits:
            </p>

            <div>
              <label className="block text-xs font-semibold text-[#242521] mb-1">
                Booking Gross Value (GMV): {formatINR(simAmount)}
              </label>
              <input
                type="range"
                min={500}
                max={20000}
                step={250}
                value={simAmount}
                onChange={(e) => setSimAmount(Number(e.target.value))}
                className="w-full accent-[#38765A]"
              />
            </div>

            <div className="rounded-xl bg-white border border-[#E2DED4] p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-[#5A5C56]">Customer Pays Total</span>
                <span className="font-bold text-[#242521]">
                  {formatINR(econ.grossAmount)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#5A5C56]">
                  HIREME Fee ({econ.commissionPercent}%)
                </span>
                <span className="font-semibold text-[#5A5C56]">
                  {formatINR(econ.platformFee)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#E2DED4] text-sm font-extrabold text-[#38765A]">
                <span>Worker Net Settlement</span>
                <span>{formatINR(econ.workerNet)}</span>
              </div>
            </div>

            <div className="flex items-center gap-2 text-[11px] text-[#244E3B]">
              <ShieldCheck className="h-4 w-4 shrink-0 text-[#38765A]" />
              <span>
                No hidden bidding fees. Funds held in escrow until completion.
              </span>
            </div>
          </Card>
        </div>
      </div>

      {mode === 'explainer' && (
        <Card surface="sand" className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="text-lg font-bold text-[#242521]">
              Ready to create your verified worker showcase?
            </h3>
            <p className="text-xs text-[#5A5C56]">
              Complete the 3-step progressive onboarding in under 60 seconds.
            </p>
          </div>
          <Button onClick={() => onNavigate('/onboarding/worker')}>
            Become a Worker →
          </Button>
        </Card>
      )}
    </div>
  );
};
