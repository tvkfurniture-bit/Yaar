import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  IndianRupee,
  PlusCircle,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  CityZone,
  SlotBlockName,
  TaskBudgetType,
  TaskScheduleType,
  WorkMode,
} from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useMarketplace } from '../../context/MarketplaceContext';
import { calculateUnitEconomics, formatINR } from '../../utils/currency';
import {
  formatShortDate,
  formatSlotLabel,
  getUpcomingDates,
} from '../../utils/date';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import {
  EscrowShieldIllustration,
  OpenSkillIllustration,
} from '../../assets/illustrations/HiremeIllustrations';

interface PostTaskWizardPageProps {
  onNavigate: (path: string) => void;
}

const POPULAR_TASK_IDEAS = [
  'Excel sales data formatting',
  'Home organizing & kitchen setup',
  'Convert design sketches to Figma',
  'Event registration desk coordinator',
  'Pet care & dog walking',
  'React website bugfix',
];

const PROHIBITED_KEYWORDS = [
  'cash delivery',
  'unlicensed electrical wiring',
  'demolition',
  'medical diagnosis',
  'illegal',
  'hawala',
];

export const PostTaskWizardPage: React.FC<PostTaskWizardPageProps> = ({
  onNavigate,
}) => {
  const { currentUser, switchPersona } = useAuth();
  const { categories, postTask, config } = useMarketplace();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);

  // Step 1: Open Requirement & Tag
  const [title, setTitle] = useState('');
  const [skillTag, setSkillTag] = useState('');
  const [description, setDescription] = useState('');
  const [workMode, setWorkMode] = useState<WorkMode>('REMOTE');

  // Step 2: Location & Timing
  const [city, setCity] = useState<CityZone>('Remote');
  const [areaLabel, setAreaLabel] = useState('Pan-India Remote');
  const [scheduleType, setScheduleType] =
    useState<TaskScheduleType>('SCHEDULED');
  const upcomingDates = useMemo(() => getUpcomingDates(7), []);
  const [scheduledDate, setScheduledDate] = useState<string>(
    upcomingDates[1] ?? upcomingDates[0]
  );
  const [slotBlock, setSlotBlock] = useState<SlotBlockName>('morning');

  // Step 3: Budget & Headcount
  const [budgetType, setBudgetType] = useState<TaskBudgetType>('FIXED');
  const [budgetInr, setBudgetInr] = useState<number>(1500);
  const [headcountRequired, setHeadcountRequired] = useState<number>(1);
  const [isBusinessShift, setIsBusinessShift] = useState(false);

  // Step 4: Safety & Instant Confirmation
  const [safetyChecked, setSafetyChecked] = useState(true);

  const econ = calculateUnitEconomics(budgetInr, config.commissionRate);

  const safetyWarning = useMemo(() => {
    const combined = `${title} ${description}`.toLowerCase();
    const hit = PROHIBITED_KEYWORDS.find((kw) => combined.includes(kw));
    if (hit) {
      return `Potential prohibited activity flag detected ("${hit}"). Tasks must comply with the HIREME Safety Charter.`;
    }
    return null;
  }, [title, description]);

  const canProceedStep1 =
    title.trim().length >= 6 && description.trim().length >= 10;
  const canProceedStep2 = Boolean(scheduledDate && areaLabel.trim());
  const canProceedStep3 = budgetInr >= 100 && headcountRequired >= 1;

  const handlePublish = () => {
    if (!currentUser) {
      switchPersona('customer-rahul');
    }

    const finalTag = skillTag.trim() || 'General Task';
    const matchedCategory = categories.find(
      (c) => c.name.toLowerCase() === finalTag.toLowerCase()
    ) || categories[0];

    postTask({
      customerId: currentUser?.id ?? 'user-rahul',
      customerName:
        currentUser?.companyName || currentUser?.name || 'Rahul Sen (Customer)',
      isBusinessShift,
      title: title.trim(),
      description: description.trim(),
      categoryId: matchedCategory.id,
      categoryName: finalTag,
      track: matchedCategory.track,
      workMode,
      city: workMode === 'REMOTE' ? 'Remote' : city,
      areaLabel: areaLabel.trim() || `${city} Area`,
      scheduleType,
      scheduledDate,
      durationDays: 1,
      slotBlock,
      budgetType,
      budgetInr: Math.round(budgetInr),
      headcountRequired,
      skillsRequired: [finalTag],
      customAttributes: {},
      safetyChecked: true,
    });

    onNavigate('/customer/tasks');
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      {/* Top Header */}
      <div>
        <button
          type="button"
          onClick={() => onNavigate('/customer/dashboard')}
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#5A5C56] hover:text-[#242521] mb-2"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#242521]">
              Post Any Task or Help
            </h1>
            <p className="text-sm text-[#5A5C56]">
              Step {step} of 4 · No rigid categories. Receive ₹0-fee quotations
              from verified talent.
            </p>
          </div>
          <Badge variant="brand">Escrow Protected</Badge>
        </div>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-4 gap-2 border-b border-[#E2DED4] pb-4">
        {[
          { num: 1, label: 'What do you need?' },
          { num: 2, label: 'When & Where' },
          { num: 3, label: 'Budget' },
          { num: 4, label: 'Publish' },
        ].map((s) => (
          <div key={s.num} className="text-center space-y-1">
            <div
              className={[
                'h-2 rounded-full transition-all',
                s.num <= step ? 'bg-[#38765A]' : 'bg-[#E2DED4]',
              ].join(' ')}
            />
            <span
              className={[
                'text-xs font-bold',
                s.num === step
                  ? 'text-[#38765A]'
                  : s.num < step
                    ? 'text-[#242521]'
                    : 'text-[#9CA3AF]',
              ].join(' ')}
            >
              {s.label}
            </span>
          </div>
        ))}
      </div>

      {/* STEP 1: OPEN REQUIREMENT & SKILL TAG */}
      {step === 1 && (
        <Card padding="lg" className="space-y-5">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-[#242521]">
              What help are you looking for?
            </h2>
            <p className="text-sm text-[#5A5C56]">
              Describe your need in simple terms—whether it&apos;s digital work,
              tutoring, cooking, or local errands.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-[#242521] mb-1">
                Task Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Need help cleaning messy sales records in Excel"
                className="w-full rounded-xl border border-[#E2DED4] px-4 py-3 text-base text-[#242521] focus:border-[#38765A] focus:outline-none"
              />
              <div className="flex flex-wrap gap-1.5 mt-2">
                <span className="text-xs text-[#5A5C56] self-center mr-1">
                  Ideas:
                </span>
                {POPULAR_TASK_IDEAS.map((idea) => (
                  <button
                    key={idea}
                    type="button"
                    onClick={() => {
                      setTitle(idea);
                      setSkillTag(idea.split(' ')[0]);
                    }}
                    className="rounded-full border border-[#E2DED4] bg-[#FAF9F6] px-2.5 py-1 text-xs text-[#5A5C56] hover:border-[#38765A] hover:text-[#242521]"
                  >
                    {idea}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-[#242521] mb-1">
                  Primary Skill or Tag
                </label>
                <input
                  type="text"
                  value={skillTag}
                  onChange={(e) => setSkillTag(e.target.value)}
                  placeholder="e.g. Excel, Cooking, Figma, Moving..."
                  className="w-full rounded-xl border border-[#E2DED4] px-4 py-2.5 text-sm text-[#242521]"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-[#242521] mb-1">
                  Digital vs. In-Person
                </label>
                <select
                  value={workMode}
                  onChange={(e) => {
                    const nextMode = e.target.value as WorkMode;
                    setWorkMode(nextMode);
                    if (nextMode === 'REMOTE') {
                      setCity('Remote');
                      setAreaLabel('Pan-India Remote');
                    } else {
                      setCity('Kolkata');
                      setAreaLabel('Salt Lake Sector V, Kolkata');
                    }
                  }}
                  className="w-full rounded-xl border border-[#E2DED4] bg-white px-4 py-2.5 text-sm"
                >
                  <option value="REMOTE">Remote / Digital (Pan-India)</option>
                  <option value="ONSITE">In-Person / Local</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-[#242521] mb-1">
                Details &amp; What Needs To Be Done
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Mention what will be provided, timelines, and expected outcome..."
                className="w-full rounded-xl border border-[#E2DED4] px-4 py-3 text-sm text-[#242521] focus:border-[#38765A] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2 border-t border-[#E2DED4]">
            <Button
              pill
              disabled={!canProceedStep1}
              rightIcon={<ArrowRight className="h-4 w-4" />}
              onClick={() => setStep(2)}
            >
              Continue to Schedule
            </Button>
          </div>
        </Card>
      )}

      {/* STEP 2: LOCATION & TIMING */}
      {step === 2 && (
        <Card padding="lg" className="space-y-5">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-[#242521]">
              When and where is this needed?
            </h2>
            <p className="text-sm text-[#5A5C56]">
              Choose preferred date and time block.
            </p>
          </div>

          <div className="space-y-4">
            {workMode !== 'REMOTE' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-bold text-[#242521] mb-1">
                    City
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value as CityZone)}
                    className="w-full rounded-xl border border-[#E2DED4] bg-white px-4 py-2.5 text-sm"
                  >
                    <option value="Kolkata">Kolkata</option>
                    <option value="Bengaluru">Bengaluru</option>
                    <option value="Pune">Pune</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-bold text-[#242521] mb-1">
                    Area / Neighborhood
                  </label>
                  <input
                    type="text"
                    value={areaLabel}
                    onChange={(e) => setAreaLabel(e.target.value)}
                    placeholder="e.g. Indiranagar or Salt Lake"
                    className="w-full rounded-xl border border-[#E2DED4] px-4 py-2.5 text-sm"
                  />
                  <p className="text-[11px] text-[#5A5C56] mt-1">
                    Exact address unlocks only after you fund escrow.
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                  Timing
                </label>
                <select
                  value={scheduleType}
                  onChange={(e) =>
                    setScheduleType(e.target.value as TaskScheduleType)
                  }
                  className="w-full rounded-xl border border-[#E2DED4] bg-white px-3 py-2 text-sm"
                >
                  <option value="SCHEDULED">Scheduled Date</option>
                  <option value="IMMEDIATE">Urgent / Today</option>
                  <option value="MULTI_DAY">Multi-Day Shift</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                  Target Date
                </label>
                <input
                  type="date"
                  value={scheduledDate}
                  onChange={(e) => setScheduledDate(e.target.value)}
                  className="w-full rounded-xl border border-[#E2DED4] px-3 py-2 text-sm font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                  Preferred Time Slot
                </label>
                <select
                  value={slotBlock}
                  onChange={(e) =>
                    setSlotBlock(e.target.value as SlotBlockName)
                  }
                  className="w-full rounded-xl border border-[#E2DED4] bg-white px-3 py-2 text-sm"
                >
                  <option value="morning">Morning (9 AM - 1 PM)</option>
                  <option value="afternoon">Afternoon (1 PM - 5 PM)</option>
                  <option value="evening">Evening (5 PM - 9 PM)</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex justify-between pt-2 border-t border-[#E2DED4]">
            <Button
              variant="outline"
              pill
              onClick={() => setStep(1)}
            >
              Back
            </Button>
            <Button
              pill
              disabled={!canProceedStep2}
              rightIcon={<ArrowRight className="h-4 w-4" />}
              onClick={() => setStep(3)}
            >
              Continue to Budget
            </Button>
          </div>
        </Card>
      )}

      {/* STEP 3: BUDGET & ESCROW PREVIEW */}
      {step === 3 && (
        <Card padding="lg" className="space-y-5">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-[#242521]">
              Set your budget
            </h2>
            <p className="text-sm text-[#5A5C56]">
              Protected by milestone escrow—funds are held safely until you sign
              off.
            </p>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                  Structure
                </label>
                <select
                  value={budgetType}
                  onChange={(e) =>
                    setBudgetType(e.target.value as TaskBudgetType)
                  }
                  className="w-full rounded-xl border border-[#E2DED4] bg-white px-3 py-2.5 text-sm"
                >
                  <option value="FIXED">Total Fixed Budget</option>
                  <option value="PER_DAY">Rate per Day</option>
                  <option value="HOURLY">Hourly Ceiling</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                  Amount (₹ INR)
                </label>
                <input
                  type="number"
                  min={100}
                  step={100}
                  value={budgetInr}
                  onChange={(e) => setBudgetInr(Number(e.target.value))}
                  className="w-full rounded-xl border border-[#E2DED4] px-3 py-2 text-base font-extrabold text-[#242521]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                  People Needed
                </label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={headcountRequired}
                  onChange={(e) => {
                    const count = Number(e.target.value);
                    setHeadcountRequired(count);
                    if (count > 1) setIsBusinessShift(true);
                  }}
                  className="w-full rounded-xl border border-[#E2DED4] px-3 py-2 text-base font-bold"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-sm font-semibold text-[#242521] cursor-pointer">
              <input
                type="checkbox"
                checked={isBusinessShift}
                onChange={(e) => setIsBusinessShift(e.target.checked)}
                className="h-4 w-4 rounded accent-[#38765A]"
              />
              <span>
                Tag as B2B business shift (consolidated GST invoice enabled)
              </span>
            </label>

            {/* Escrow Math Preview */}
            <div className="rounded-2xl border border-[#38765A]/25 bg-[#EBF3EF] p-4 text-xs sm:text-sm space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-[#244E3B]">
                <ShieldCheck className="h-4 w-4 text-[#38765A]" />
                Transparent Escrow Guarantee
              </div>
              <div className="flex justify-between text-[#242521]">
                <span>Total Escrow Deposit (You Pay):</span>
                <span className="font-extrabold">
                  {formatINR(econ.grossAmount)}
                </span>
              </div>
              <div className="flex justify-between text-[#5A5C56]">
                <span>
                  Includes 10% HIREME fee ({formatINR(econ.platformFee)})
                </span>
                <span className="font-semibold text-[#38765A]">
                  Worker receives {formatINR(econ.workerNet)} upon approval
                </span>
              </div>
            </div>
          </div>

          <div className="flex justify-between pt-2 border-t border-[#E2DED4]">
            <Button
              variant="outline"
              pill
              onClick={() => setStep(2)}
            >
              Back
            </Button>
            <Button
              pill
              disabled={!canProceedStep3}
              rightIcon={<ArrowRight className="h-4 w-4" />}
              onClick={() => setStep(4)}
            >
              Review &amp; Publish
            </Button>
          </div>
        </Card>
      )}

      {/* STEP 4: REVIEW, SAFETY & PUBLISH */}
      {step === 4 && (
        <Card padding="lg" className="space-y-5">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-[#38765A]" />
            <h2 className="text-lg font-bold text-[#242521]">
              Review &amp; Publish Live
            </h2>
          </div>

          {safetyWarning && (
            <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-800">
              <ShieldAlert className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{safetyWarning}</span>
            </div>
          )}

          <div className="rounded-2xl border border-[#E2DED4] bg-[#FAF9F6] p-5 space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="brand">{skillTag || 'Custom Task'}</Badge>
              <Badge variant={workMode === 'REMOTE' ? 'info' : 'warning'}>
                {workMode} · {city}
              </Badge>
              {isBusinessShift && <Badge variant="warning">B2B Shift</Badge>}
            </div>

            <h3 className="text-xl font-extrabold text-[#242521]">{title}</h3>
            <p className="text-sm text-[#5A5C56] leading-relaxed">
              {description}
            </p>

            <div className="grid grid-cols-2 gap-3 pt-3 border-t border-[#E2DED4] text-xs">
              <div>
                <span className="text-[#5A5C56]">Target Schedule:</span>
                <p className="font-bold text-[#242521]">
                  {formatShortDate(scheduledDate)} ·{' '}
                  {formatSlotLabel(slotBlock).split(' ')[0]}
                </p>
              </div>
              <div>
                <span className="text-[#5A5C56]">Headcount:</span>
                <p className="font-bold text-[#242521]">
                  {headcountRequired} person
                  {headcountRequired > 1 ? 's' : ''}
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-[#E2DED4] flex justify-between items-center">
              <span className="font-bold text-[#242521]">Total Budget:</span>
              <span className="text-xl font-extrabold text-[#38765A]">
                {formatINR(budgetInr)}
              </span>
            </div>
          </div>

          <label className="flex items-start gap-2 cursor-pointer text-xs text-[#5A5C56]">
            <input
              type="checkbox"
              checked={safetyChecked}
              onChange={(e) => setSafetyChecked(e.target.checked)}
              className="h-4 w-4 mt-0.5 rounded accent-[#38765A]"
            />
            <span>
              I confirm this task complies with Indian laws and the HIREME
              Worker Protection Charter.
            </span>
          </label>

          <div className="flex justify-between pt-2 border-t border-[#E2DED4]">
            <Button
              variant="outline"
              pill
              onClick={() => setStep(3)}
            >
              Back
            </Button>
            <Button
              pill
              disabled={Boolean(safetyWarning)}
              onClick={handlePublish}
            >
              Publish Task Live (₹0 Fee)
            </Button>
          </div>
        </Card>
      )}
    </div>
  );
};
