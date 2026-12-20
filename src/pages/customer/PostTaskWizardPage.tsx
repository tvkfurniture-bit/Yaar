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

interface PostTaskWizardPageProps {
  onNavigate: (path: string) => void;
}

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

  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  const activeCategories = useMemo(
    () => categories.filter((c) => c.active),
    [categories]
  );

  // Step 1: Category & Scope
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCatId, setSelectedCatId] = useState(
    activeCategories[0]?.id ?? 'cat-data'
  );
  const [workMode, setWorkMode] = useState<WorkMode>('REMOTE');
  const [skillsRaw, setSkillsRaw] = useState('Excel, Data Cleaning');
  const [customAttrMap, setCustomAttrMap] = useState<Record<string, string>>(
    {}
  );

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
  const [durationDays] = useState<number>(1);

  // Step 3: Budget & Headcount
  const [budgetType, setBudgetType] = useState<TaskBudgetType>('FIXED');
  const [budgetInr, setBudgetInr] = useState<number>(1500);
  const [headcountRequired, setHeadcountRequired] = useState<number>(1);
  const [isBusinessShift, setIsBusinessShift] = useState(false);

  // Step 4: Safety & Compliance Check
  const [safetyChecked, setSafetyChecked] = useState(false);

  const activeCategory = useMemo(
    () =>
      activeCategories.find((c) => c.id === selectedCatId) ??
      activeCategories[0] ??
      categories[0],
    [activeCategories, categories, selectedCatId]
  );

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
    title.trim().length >= 8 && description.trim().length >= 15;
  const canProceedStep2 = Boolean(scheduledDate && areaLabel.trim());
  const canProceedStep3 = budgetInr >= 100 && headcountRequired >= 1;
  const canPublish = safetyChecked && !safetyWarning;

  const handleCategoryChange = (nextCatId: string) => {
    setSelectedCatId(nextCatId);
    setCustomAttrMap({});
  };

  const handlePublish = () => {
    if (!currentUser) {
      switchPersona('customer-rahul');
    }

    const skills = skillsRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    postTask({
      customerId: currentUser?.id ?? 'user-rahul',
      customerName:
        currentUser?.companyName || currentUser?.name || 'Rahul Sen (Customer)',
      isBusinessShift,
      title: title.trim(),
      description: description.trim(),
      categoryId: activeCategory.id,
      categoryName: activeCategory.name,
      track: activeCategory.track,
      workMode,
      city: workMode === 'REMOTE' ? 'Remote' : city,
      areaLabel: areaLabel.trim() || `${city} Zone`,
      scheduleType,
      scheduledDate,
      durationDays,
      slotBlock,
      budgetType,
      budgetInr: Math.round(budgetInr),
      headcountRequired,
      skillsRequired: skills.length > 0 ? skills : ['General Support'],
      customAttributes: customAttrMap,
      safetyChecked: true,
    });

    onNavigate('/customer/tasks');
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <button
          type="button"
          onClick={() => onNavigate('/customer/dashboard')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A5C56] hover:text-[#242521] mb-2"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </button>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#242521]">
              Post a Requirement Wizard (Engine 2)
            </h1>
            <p className="text-xs sm:text-sm text-[#5A5C56]">
              Step {step} of 5 · Receive transparent quotations from verified Indian talent.
            </p>
          </div>
          <Badge variant="brand">Escrow Protected</Badge>
        </div>
      </div>

      {/* Stepper */}
      <div className="grid grid-cols-5 gap-2 border-b border-[#E2DED4] pb-4">
        {[
          { num: 1, label: 'Scope' },
          { num: 2, label: 'Schedule' },
          { num: 3, label: 'Budget' },
          { num: 4, label: 'Safety' },
          { num: 5, label: 'Publish' },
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
                'text-[11px] font-bold',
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

      {/* STEP 1: Category, Scope & Dynamic Category Attributes */}
      {step === 1 && (
        <Card className="space-y-4">
          <div className="flex items-center gap-2 border-b border-[#E2DED4] pb-3">
            <PlusCircle className="h-4 w-4 text-[#38765A]" />
            <h2 className="text-base font-bold text-[#242521]">
              Step 1: Category &amp; Requirement Scope
            </h2>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                Task Title
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Clean 5,000 messy rows of sales data in Excel"
                className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm text-[#242521] focus:border-[#38765A] focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                  Category
                </label>
                <select
                  value={selectedCatId}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  className="w-full rounded-lg border border-[#E2DED4] bg-white px-3 py-2 text-sm text-[#242521]"
                >
                  {activeCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                  Digital vs. Physical On-site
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
                  className="w-full rounded-lg border border-[#E2DED4] bg-white px-3 py-2 text-sm text-[#242521]"
                >
                  <option value="REMOTE">Digital / Remote (Pan-India)</option>
                  <option value="ONSITE">Physical / On-site Local</option>
                </select>
              </div>
            </div>

            {/* Module 03: Dynamic Category Attributes */}
            {activeCategory && activeCategory.attributes.length > 0 && (
              <div className="rounded-xl border border-[#38765A]/20 bg-[#EBF3EF]/50 p-3.5 space-y-2.5">
                <p className="text-xs font-bold uppercase tracking-wider text-[#244E3B]">
                  {activeCategory.name} Specifications
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {activeCategory.attributes.map((attr) => (
                    <div key={attr.key}>
                      <label className="block text-[11px] font-semibold text-[#242521] mb-1">
                        {attr.label}
                      </label>
                      {attr.type === 'select' && attr.options ? (
                        <select
                          value={customAttrMap[attr.key] ?? attr.options[0]}
                          onChange={(e) =>
                            setCustomAttrMap((prev) => ({
                              ...prev,
                              [attr.key]: e.target.value,
                            }))
                          }
                          className="w-full rounded-lg border border-[#E2DED4] bg-white px-2.5 py-1.5 text-xs"
                        >
                          {attr.options.map((opt) => (
                            <option key={opt} value={opt}>
                              {opt}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type={attr.type === 'number' ? 'number' : 'text'}
                          value={customAttrMap[attr.key] ?? ''}
                          onChange={(e) =>
                            setCustomAttrMap((prev) => ({
                              ...prev,
                              [attr.key]: e.target.value,
                            }))
                          }
                          placeholder={attr.placeholder || ''}
                          className="w-full rounded-lg border border-[#E2DED4] bg-white px-2.5 py-1.5 text-xs"
                        />
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                Required Skills / Tools (comma separated)
              </label>
              <input
                type="text"
                value={skillsRaw}
                onChange={(e) => setSkillsRaw(e.target.value)}
                className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm text-[#242521]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                Detailed Description &amp; Deliverables
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Outline what needs to be done, prerequisite files or access, and what constitutes completion..."
                className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm text-[#242521] focus:border-[#38765A] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2 border-t border-[#E2DED4]">
            <Button
              disabled={!canProceedStep1}
              rightIcon={<ArrowRight className="h-4 w-4" />}
              onClick={() => setStep(2)}
            >
              Continue to Schedule
            </Button>
          </div>
        </Card>
      )}

      {/* STEP 2: Location & Timing */}
      {step === 2 && (
        <Card className="space-y-4">
          <div className="flex items-center gap-2 border-b border-[#E2DED4] pb-3">
            <Clock className="h-4 w-4 text-[#38765A]" />
            <h2 className="text-base font-bold text-[#242521]">
              Step 2: Schedule &amp; Location
            </h2>
          </div>

          <div className="space-y-3">
            {workMode !== 'REMOTE' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                    City Zone
                  </label>
                  <select
                    value={city}
                    onChange={(e) => setCity(e.target.value as CityZone)}
                    className="w-full rounded-lg border border-[#E2DED4] bg-white px-3 py-2 text-sm text-[#242521]"
                  >
                    <option value="Kolkata">Kolkata</option>
                    <option value="Bengaluru">Bengaluru</option>
                    <option value="Pune">Pune</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                    Neighborhood / Site Area
                  </label>
                  <input
                    type="text"
                    value={areaLabel}
                    onChange={(e) => setAreaLabel(e.target.value)}
                    placeholder="e.g. Indiranagar, Bengaluru"
                    className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm"
                  />
                  <p className="text-[11px] text-[#5A5C56] mt-1">
                    Privacy Guard: Exact building details unlock only after escrow funding.
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                  Schedule Type
                </label>
                <select
                  value={scheduleType}
                  onChange={(e) =>
                    setScheduleType(e.target.value as TaskScheduleType)
                  }
                  className="w-full rounded-lg border border-[#E2DED4] bg-white px-3 py-2 text-sm"
                >
                  <option value="SCHEDULED">Scheduled Date</option>
                  <option value="IMMEDIATE">Immediate / Urgent</option>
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
                  className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm font-semibold"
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
                  className="w-full rounded-lg border border-[#E2DED4] bg-white px-3 py-2 text-sm capitalize"
                >
                  <option value="morning">Morning (9 AM–1 PM)</option>
                  <option value="afternoon">Afternoon (1 PM–5 PM)</option>
                  <option value="evening">Evening (5 PM–9 PM)</option>
                </select>
              </div>
            </div>
          </div>

          <div className="flex justify-between pt-2 border-t border-[#E2DED4]">
            <Button variant="outline" onClick={() => setStep(1)}>
              Back
            </Button>
            <Button
              disabled={!canProceedStep2}
              rightIcon={<ArrowRight className="h-4 w-4" />}
              onClick={() => setStep(3)}
            >
              Continue to Budget
            </Button>
          </div>
        </Card>
      )}

      {/* STEP 3: Budget & Headcount */}
      {step === 3 && (
        <Card className="space-y-4">
          <div className="flex items-center gap-2 border-b border-[#E2DED4] pb-3">
            <IndianRupee className="h-4 w-4 text-[#38765A]" />
            <h2 className="text-base font-bold text-[#242521]">
              Step 3: Budget &amp; Headcount
            </h2>
          </div>

          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                  Budget Structure
                </label>
                <select
                  value={budgetType}
                  onChange={(e) =>
                    setBudgetType(e.target.value as TaskBudgetType)
                  }
                  className="w-full rounded-lg border border-[#E2DED4] bg-white px-3 py-2 text-sm"
                >
                  <option value="FIXED">Fixed Task Budget</option>
                  <option value="PER_DAY">Rate / Day</option>
                  <option value="HOURLY">Hourly Ceiling</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                  Budget Amount (₹ INR)
                </label>
                <input
                  type="number"
                  min={100}
                  step={100}
                  value={budgetInr}
                  onChange={(e) => setBudgetInr(Number(e.target.value))}
                  className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm font-semibold"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                  Workers Required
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
                  className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm font-semibold"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs font-semibold text-[#242521] cursor-pointer pt-1">
              <input
                type="checkbox"
                checked={isBusinessShift}
                onChange={(e) => setIsBusinessShift(e.target.checked)}
                className="h-4 w-4 rounded accent-[#38765A]"
              />
              <span>
                Tag as B2B Business Workforce Shift (GST invoice enabled)
              </span>
            </label>

            <div className="rounded-xl border border-[#38765A]/20 bg-[#EBF3EF] p-3.5 text-xs space-y-1">
              <div className="flex items-center gap-1.5 font-bold text-[#244E3B]">
                <ShieldCheck className="h-4 w-4 text-[#38765A]" />
                Transparent Escrow Breakdown Preview
              </div>
              <div className="flex justify-between">
                <span>Total Escrow Deposit:</span>
                <span className="font-bold text-[#242521]">
                  {formatINR(econ.grossAmount)}
                </span>
              </div>
              <div className="flex justify-between text-[#5A5C56]">
                <span>
                  HIREME Protection &amp; Platform Fee ({econ.commissionPercent}%):
                </span>
                <span>{formatINR(econ.platformFee)}</span>
              </div>
              <div className="flex justify-between text-[#38765A] font-semibold pt-1 border-t border-[#38765A]/15">
                <span>Worker Receives Upon Your Approval:</span>
                <span>{formatINR(econ.workerNet)}</span>
              </div>
            </div>
          </div>

          <div className="flex justify-between pt-2 border-t border-[#E2DED4]">
            <Button variant="outline" onClick={() => setStep(2)}>
              Back
            </Button>
            <Button
              disabled={!canProceedStep3}
              rightIcon={<ArrowRight className="h-4 w-4" />}
              onClick={() => setStep(4)}
            >
              Continue to Safety Check
            </Button>
          </div>
        </Card>
      )}

      {/* STEP 4: Safety & Compliance Check */}
      {step === 4 && (
        <Card className="space-y-4">
          <div className="flex items-center gap-2 border-b border-[#E2DED4] pb-3">
            <ShieldCheck className="h-4 w-4 text-[#38765A]" />
            <h2 className="text-base font-bold text-[#242521]">
              Step 4: Safety &amp; Worker Protection Charter Check
            </h2>
          </div>

          <div className="space-y-3 text-xs">
            {safetyWarning && (
              <div className="flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3.5 text-red-800">
                <ShieldAlert className="h-5 w-5 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Compliance Warning</p>
                  <p className="mt-0.5">{safetyWarning}</p>
                </div>
              </div>
            )}

            <div className="rounded-xl border border-[#E2DED4] bg-[#FAF9F6] p-4 space-y-2 text-[#5A5C56]">
              <p className="font-bold text-[#242521]">
                HIREME Community Guidelines &amp; Charter Rules:
              </p>
              <ul className="space-y-1 list-disc list-inside">
                <li>
                  No cash delivery, physical hazardous labor, or prohibited
                  services.
                </li>
                <li>
                  Customer funds are held in mock escrow and released only upon
                  your milestone approval.
                </li>
                <li>
                  Worker safety check-ins and emergency contacts are monitored on
                  physical on-site shifts.
                </li>
              </ul>
            </div>

            <label className="flex items-start gap-2.5 pt-2 cursor-pointer">
              <input
                type="checkbox"
                checked={safetyChecked}
                onChange={(e) => setSafetyChecked(e.target.checked)}
                className="h-4 w-4 mt-0.5 rounded accent-[#38765A]"
              />
              <span className="text-xs font-semibold text-[#242521] leading-relaxed">
                I confirm this task complies with Indian laws and the HIREME
                Worker Protection Charter.
              </span>
            </label>
          </div>

          <div className="flex justify-between pt-2 border-t border-[#E2DED4]">
            <Button variant="outline" onClick={() => setStep(3)}>
              Back
            </Button>
            <Button
              disabled={!canPublish}
              rightIcon={<ArrowRight className="h-4 w-4" />}
              onClick={() => setStep(5)}
            >
              Review &amp; Publish
            </Button>
          </div>
        </Card>
      )}

      {/* STEP 5: Review & Publish */}
      {step === 5 && (
        <Card className="space-y-4">
          <div className="flex items-center gap-2 border-b border-[#E2DED4] pb-3">
            <CheckCircle2 className="h-4 w-4 text-[#38765A]" />
            <h2 className="text-base font-bold text-[#242521]">
              Step 5: Review &amp; Instant Publish
            </h2>
          </div>

          <div className="rounded-xl border border-[#E2DED4] bg-[#FAF9F6] p-4 space-y-2.5 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="brand">{activeCategory.name}</Badge>
              <Badge variant={workMode === 'REMOTE' ? 'info' : 'warning'}>
                {workMode} · {city}
              </Badge>
              {isBusinessShift && <Badge variant="warning">B2B Shift</Badge>}
            </div>

            <h3 className="text-base font-bold text-[#242521] pt-1">{title}</h3>
            <p className="text-[#5A5C56] leading-relaxed">{description}</p>

            {Object.keys(customAttrMap).length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {Object.entries(customAttrMap).map(([k, v]) => (
                  <span
                    key={k}
                    className="rounded-md bg-white border border-[#E2DED4] px-2 py-0.5 text-[11px] font-medium text-[#242521]"
                  >
                    {k}: {v}
                  </span>
                ))}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2 pt-2 border-t border-[#E2DED4]">
              <div>
                <p className="text-[#5A5C56]">Schedule:</p>
                <p className="font-semibold text-[#242521]">
                  {formatShortDate(scheduledDate)} ·{' '}
                  {formatSlotLabel(slotBlock).split(' ')[0]}
                </p>
              </div>
              <div>
                <p className="text-[#5A5C56]">Headcount Required:</p>
                <p className="font-semibold text-[#242521]">
                  {headcountRequired} professional
                  {headcountRequired > 1 ? 's' : ''}
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-[#E2DED4] flex justify-between text-sm">
              <span className="font-bold text-[#242521]">
                Task Budget ({budgetType}):
              </span>
              <span className="font-extrabold text-[#38765A]">
                {formatINR(budgetInr)}
              </span>
            </div>
          </div>

          <div className="flex justify-between pt-2 border-t border-[#E2DED4]">
            <Button variant="outline" onClick={() => setStep(4)}>
              Back
            </Button>
            <Button onClick={handlePublish}>Publish Live to Task Board</Button>
          </div>
        </Card>
      )}
    </div>
  );
};
