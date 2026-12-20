import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Edit3,
  Eye,
  EyeOff,
  PlusCircle,
} from 'lucide-react';
import { PricingModel, ServicePackage, WorkMode } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useMarketplace } from '../../context/MarketplaceContext';
import { formatINR } from '../../utils/currency';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Modal } from '../../components/common/Modal';
import {
  EmptyStateIllustration,
  OpenSkillIllustration,
} from '../../assets/illustrations/HiremeIllustrations';

interface WorkerServicesManagerPageProps {
  onNavigate: (path: string) => void;
}

const QUICK_SKILL_IDEAS = [
  'Home Cooking',
  'Guitar Tutoring',
  'Excel & GST',
  'Pet Sitting',
  'UI/UX Design',
  'Bike Errands',
  'Spoken English',
];

export const WorkerServicesManagerPage: React.FC<
  WorkerServicesManagerPageProps
> = ({ onNavigate }) => {
  const { currentUser } = useAuth();
  const {
    users,
    services,
    categories,
    createService,
    updateService,
    toggleServiceActive,
  } = useMarketplace();

  const worker = useMemo(() => {
    if (currentUser?.workerProfile) return currentUser;
    return users.find((u) => u.id === 'user-priya') ?? users[0];
  }, [currentUser, users]);

  const profile = worker?.workerProfile;

  const myServices = useMemo(
    () => (worker ? services.filter((s) => s.workerId === worker.id) : []),
    [services, worker]
  );

  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServicePackage | null>(
    null
  );
  const [title, setTitle] = useState('');
  const [skillTag, setSkillTag] = useState('');
  const [description, setDescription] = useState('');
  const [pricingModel, setPricingModel] = useState<PricingModel>('FIXED');
  const [priceInr, setPriceInr] = useState<number>(800);
  const [turnaroundLabel, setTurnaroundLabel] = useState('2 Hours');
  const [deliverablesRaw, setDeliverablesRaw] = useState(
    'On-time completion, Clear communication'
  );
  const [workMode, setWorkMode] = useState<WorkMode>('HYBRID');
  const [customAttrMap, setCustomAttrMap] = useState<Record<string, string>>(
    {}
  );
  const [error, setError] = useState('');

  // Optional preset schema match if user picks a known category tag
  const matchedPresetCategory = useMemo(
    () =>
      categories.find(
        (c) => c.name.toLowerCase() === skillTag.trim().toLowerCase()
      ),
    [categories, skillTag]
  );

  if (!worker || !profile) {
    return (
      <Card surface="sand" className="text-center py-12">
        <p className="text-base font-bold text-[#242521]">
          No worker profile active.
        </p>
      </Card>
    );
  }

  const handleOpenCreateModal = () => {
    setEditingService(null);
    setTitle('');
    setSkillTag('');
    setDescription('');
    setPricingModel('FIXED');
    setPriceInr(800);
    setTurnaroundLabel('2 Hours');
    setDeliverablesRaw('On-time completion, Direct progress updates');
    setWorkMode('HYBRID');
    setCustomAttrMap({});
    setError('');
    setModalOpen(true);
  };

  const handleOpenEditModal = (svc: ServicePackage) => {
    setEditingService(svc);
    setTitle(svc.title);
    setSkillTag(svc.categoryName);
    setDescription(svc.description);
    setPricingModel(svc.pricingModel);
    setPriceInr(svc.priceInr);
    setTurnaroundLabel(svc.turnaroundLabel);
    setDeliverablesRaw(svc.deliverables.join(', '));
    setWorkMode(svc.workMode);
    setCustomAttrMap({ ...svc.customAttributes });
    setError('');
    setModalOpen(true);
  };

  const handleSaveService = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 4 || description.trim().length < 10) {
      setError('Please add a clear title and brief summary of your help.');
      return;
    }

    const finalLabel = skillTag.trim() || 'Open Free-Time Skill';
    const deliverables = deliverablesRaw
      .split(',')
      .map((d) => d.trim())
      .filter(Boolean);

    const safeSvgBanner = `data:image/svg+xml,${encodeURIComponent(
      `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 280'><rect width='600' height='280' fill='%23EBF3EF'/><circle cx='530' cy='50' r='80' fill='%2338765A' opacity='0.12'/><text x='36' y='140' fill='%23242521' font-family='sans-serif' font-weight='800' font-size='22'>${title.trim().slice(0, 32)}</text><text x='36' y='175' fill='%2338765A' font-family='sans-serif' font-weight='700' font-size='15'>${finalLabel.slice(0, 32)}</text></svg>`
    )}`;

    const payload = {
      categoryId: matchedPresetCategory?.id ?? 'cat-open',
      categoryName: finalLabel,
      track:
        matchedPresetCategory?.track ??
        (workMode === 'REMOTE' ? 'DIGITAL' : 'HOME_LOCAL'),
      workMode,
      city: workMode === 'REMOTE' ? ('Remote' as const) : worker.city,
      title: title.trim(),
      description: description.trim(),
      pricingModel,
      priceInr: Math.max(100, priceInr),
      turnaroundLabel: turnaroundLabel.trim() || 'Flexible',
      deliverables:
        deliverables.length > 0 ? deliverables : ['Reliable completion'],
      cancellationPolicy: 'Free reschedule or refund prior to start.',
      customAttributes: customAttrMap,
      coverImageUrl: editingService?.coverImageUrl || safeSvgBanner,
    };

    if (editingService) {
      updateService(editingService.id, payload);
    } else {
      createService({
        ...payload,
        workerId: worker.id,
        workerName: worker.name,
        workerSlug: profile.slug,
        active: true,
        moderationStatus: 'APPROVED',
      });
    }

    setModalOpen(false);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      {/* Illustrated Minimalist Header */}
      <Card className="flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#242521]">
            My Offered Skills &amp; Services
          </h1>
          <p className="text-sm sm:text-base text-[#5A5C56] max-w-xl">
            Offer whatever you are good at during your free hours—zero category
            restrictions.
          </p>
          <div className="pt-1">
            <Button
              pill
              leftIcon={<PlusCircle className="h-4 w-4" />}
              onClick={handleOpenCreateModal}
            >
              Add Any Skill / Service
            </Button>
          </div>
        </div>

        <OpenSkillIllustration className="w-48 h-auto shrink-0 self-center" />
      </Card>

      {/* Services List */}
      {myServices.length === 0 ? (
        <Card surface="sand" className="text-center py-12 space-y-3">
          <EmptyStateIllustration className="w-28 h-28 mx-auto" />
          <h2 className="text-lg font-bold text-[#242521]">
            No offerings listed yet
          </h2>
          <p className="text-sm text-[#5A5C56] max-w-sm mx-auto">
            Turn your spare time into income by listing any skill you enjoy.
          </p>
          <Button pill onClick={handleOpenCreateModal}>
            Publish First Skill
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {myServices.map((svc) => (
            <Card
              key={svc.id}
              className="flex flex-col md:flex-row md:items-center justify-between gap-5"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="brand">{svc.categoryName}</Badge>
                  <Badge variant={svc.active ? 'success' : 'neutral'} dot>
                    {svc.active ? 'Live' : 'Paused'}
                  </Badge>
                  <span className="text-xs font-semibold text-[#5A5C56]">
                    {svc.workMode} · {svc.city}
                  </span>
                </div>

                <h3 className="text-lg font-extrabold text-[#242521]">
                  {svc.title}
                </h3>
                <p className="text-sm text-[#5A5C56] line-clamp-2">
                  {svc.description}
                </p>

                <div className="flex flex-wrap items-center gap-4 text-sm pt-1">
                  <span className="font-extrabold text-[#242521]">
                    {formatINR(svc.priceInr)}{' '}
                    <span className="text-xs font-medium text-[#5A5C56]">
                      ({svc.pricingModel.replace('_', ' ')})
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-[#5A5C56]">
                    <Clock className="h-3.5 w-3.5 text-[#38765A]" />
                    {svc.turnaroundLabel}
                  </span>
                </div>
              </div>

              <div className="flex flex-row md:flex-col items-center md:items-end justify-between gap-2.5 border-t md:border-t-0 md:border-l border-[#E2DED4] pt-3 md:pt-0 md:pl-5 shrink-0">
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    pill
                    leftIcon={<Edit3 className="h-3.5 w-3.5" />}
                    onClick={() => handleOpenEditModal(svc)}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    pill
                    leftIcon={
                      svc.active ? (
                        <EyeOff className="h-3.5 w-3.5" />
                      ) : (
                        <Eye className="h-3.5 w-3.5" />
                      )
                    }
                    onClick={() => toggleServiceActive(svc.id)}
                  >
                    {svc.active ? 'Pause' : 'Activate'}
                  </Button>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigate(`/p/${profile.slug}`)}
                  className="text-xs font-bold text-[#38765A] hover:underline"
                >
                  Preview Public Card →
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Open-Skill Create / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          editingService ? 'Edit Your Offering' : 'Offer Any Skill or Help'
        }
        subtitle="Type any skill you have—no fixed categories required."
        maxWidth="lg"
      >
        <form onSubmit={handleSaveService} className="space-y-4">
          <div>
            <label className="block text-sm font-bold text-[#242521] mb-1">
              What help or service are you offering?
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Weekend Home-Cooked Bengali Meals / Acoustic Guitar Class"
              className="w-full rounded-xl border border-[#E2DED4] px-3.5 py-2.5 text-sm text-[#242521] focus:border-[#38765A] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-sm font-bold text-[#242521] mb-1">
              Skill / Tag (type anything or pick an optional idea)
            </label>
            <input
              type="text"
              value={skillTag}
              onChange={(e) => setSkillTag(e.target.value)}
              placeholder="e.g. Cooking, Guitar, Excel, Errands, Yoga..."
              className="w-full rounded-xl border border-[#E2DED4] px-3.5 py-2.5 text-sm text-[#242521] focus:border-[#38765A] focus:outline-none"
            />
            <div className="flex flex-wrap gap-1.5 mt-2">
              {QUICK_SKILL_IDEAS.map((idea) => (
                <button
                  key={idea}
                  type="button"
                  onClick={() => setSkillTag(idea)}
                  className="rounded-full border border-[#E2DED4] bg-[#FAF9F6] px-2.5 py-1 text-xs font-medium text-[#5A5C56] hover:border-[#38765A] hover:text-[#244E3B]"
                >
                  + {idea}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                Work Mode
              </label>
              <select
                value={workMode}
                onChange={(e) => setWorkMode(e.target.value as WorkMode)}
                className="w-full rounded-xl border border-[#E2DED4] bg-white px-3 py-2 text-sm"
              >
                <option value="HYBRID">Remote &amp; Local</option>
                <option value="REMOTE">Remote Only</option>
                <option value="ONSITE">In-Person ({worker.city})</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                Pricing Type
              </label>
              <select
                value={pricingModel}
                onChange={(e) =>
                  setPricingModel(e.target.value as PricingModel)
                }
                className="w-full rounded-xl border border-[#E2DED4] bg-white px-3 py-2 text-sm"
              >
                <option value="FIXED">Fixed</option>
                <option value="HOURLY">Per Hour</option>
                <option value="PER_DAY">Per Day</option>
                <option value="PER_UNIT">Per Session</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                Rate (₹ INR)
              </label>
              <input
                type="number"
                min={100}
                step={50}
                required
                value={priceInr}
                onChange={(e) => setPriceInr(Number(e.target.value))}
                className="w-full rounded-xl border border-[#E2DED4] px-3 py-2 text-sm font-bold"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                Time / Turnaround
              </label>
              <input
                type="text"
                value={turnaroundLabel}
                onChange={(e) => setTurnaroundLabel(e.target.value)}
                placeholder="e.g. 2 Hours, Same Day"
                className="w-full rounded-xl border border-[#E2DED4] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                What&apos;s Included (comma separated)
              </label>
              <input
                type="text"
                value={deliverablesRaw}
                onChange={(e) => setDeliverablesRaw(e.target.value)}
                className="w-full rounded-xl border border-[#E2DED4] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-bold text-[#242521] mb-1">
              Short Description
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain briefly how you help..."
              className="w-full rounded-xl border border-[#E2DED4] px-3.5 py-2.5 text-sm"
            />
          </div>

          {error && (
            <p className="text-xs font-semibold text-[#EF4444]">{error}</p>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-[#E2DED4]">
            <Button
              type="button"
              variant="outline"
              pill
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" pill>
              {editingService ? 'Save Changes' : 'Publish Live'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
