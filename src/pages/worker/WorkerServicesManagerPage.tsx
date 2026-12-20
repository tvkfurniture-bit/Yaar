import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Edit3,
  Eye,
  EyeOff,
  Package,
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

interface WorkerServicesManagerPageProps {
  onNavigate: (path: string) => void;
}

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

  // Shared Create / Edit Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServicePackage | null>(
    null
  );
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [selectedCatId, setSelectedCatId] = useState(
    categories[0]?.id ?? 'cat-data'
  );
  const [pricingModel, setPricingModel] = useState<PricingModel>('FIXED');
  const [priceInr, setPriceInr] = useState<number>(1200);
  const [turnaroundLabel, setTurnaroundLabel] = useState('24 Hours');
  const [deliverablesRaw, setDeliverablesRaw] = useState(
    'Deduplicated spreadsheet, Automated pivot summary, 1 revision round'
  );
  const [cancellationPolicy, setCancellationPolicy] = useState(
    'Full refund if cancelled before work begins.'
  );
  const [workMode, setWorkMode] = useState<WorkMode>('REMOTE');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [customAttrMap, setCustomAttrMap] = useState<Record<string, string>>(
    {}
  );
  const [error, setError] = useState('');

  const activeCategory = useMemo(
    () => categories.find((c) => c.id === selectedCatId) ?? categories[0],
    [categories, selectedCatId]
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
    setDescription('');
    setSelectedCatId(categories[0]?.id ?? 'cat-data');
    setPricingModel('FIXED');
    setPriceInr(1200);
    setTurnaroundLabel('24 Hours');
    setDeliverablesRaw(
      'Deduplicated master spreadsheet, Automated pivot summary, 1 revision'
    );
    setCancellationPolicy('Full refund if cancelled before work begins.');
    setWorkMode('REMOTE');
    setCoverImageUrl('');
    setCustomAttrMap({});
    setError('');
    setModalOpen(true);
  };

  const handleOpenEditModal = (svc: ServicePackage) => {
    setEditingService(svc);
    setTitle(svc.title);
    setDescription(svc.description);
    setSelectedCatId(svc.categoryId);
    setPricingModel(svc.pricingModel);
    setPriceInr(svc.priceInr);
    setTurnaroundLabel(svc.turnaroundLabel);
    setDeliverablesRaw(svc.deliverables.join(', '));
    setCancellationPolicy(svc.cancellationPolicy);
    setWorkMode(svc.workMode);
    setCoverImageUrl(svc.coverImageUrl);
    setCustomAttrMap({ ...svc.customAttributes });
    setError('');
    setModalOpen(true);
  };

  const handleSaveService = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 5 || description.trim().length < 15) {
      setError(
        'Please provide a complete title and descriptive service summary.'
      );
      return;
    }

    const deliverables = deliverablesRaw
      .split(',')
      .map((d) => d.trim())
      .filter(Boolean);

    const safeSvgBanner = `data:image/svg+xml,${encodeURIComponent(
      `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 600 280'><rect width='600' height='280' fill='%23EBF3EF'/><text x='36' y='140' fill='%23242521' font-family='sans-serif' font-weight='800' font-size='22'>${title.trim().slice(0, 32)}</text><text x='36' y='175' fill='%2338765A' font-family='sans-serif' font-weight='700' font-size='14'>${activeCategory.name}</text></svg>`
    )}`;

    const payload = {
      categoryId: activeCategory.id,
      categoryName: activeCategory.name,
      track: activeCategory.track,
      workMode,
      city: workMode === 'REMOTE' ? ('Remote' as const) : worker.city,
      title: title.trim(),
      description: description.trim(),
      pricingModel,
      priceInr: Math.max(100, priceInr),
      turnaroundLabel: turnaroundLabel.trim() || '24 Hours',
      deliverables:
        deliverables.length > 0 ? deliverables : ['Standard package delivery'],
      cancellationPolicy: cancellationPolicy.trim(),
      customAttributes: customAttrMap,
      coverImageUrl: coverImageUrl.trim() || safeSvgBanner,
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
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#242521]">
            My Service Packages Catalog
          </h1>
          <p className="text-xs sm:text-sm text-[#5A5C56] mt-0.5">
            Engine 1: Publish, edit, or pause pre-packaged outcomes clients can book with locked scope.
          </p>
        </div>

        <Button
          leftIcon={<PlusCircle className="h-4 w-4" />}
          onClick={handleOpenCreateModal}
        >
          Publish New Service
        </Button>
      </div>

      {myServices.length === 0 ? (
        <Card surface="sand" className="text-center py-12 space-y-3">
          <Package className="h-8 w-8 text-[#5A5C56] mx-auto" />
          <h2 className="text-base font-bold text-[#242521]">
            No services published yet.
          </h2>
          <p className="text-xs text-[#5A5C56] max-w-sm mx-auto">
            Package your most common deliverables into fixed-price listings to
            start getting direct customer bookings.
          </p>
          <Button size="sm" onClick={handleOpenCreateModal}>
            Create First Package
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {myServices.map((svc) => (
            <Card
              key={svc.id}
              className="flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-2 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="brand">{svc.categoryName}</Badge>
                  <Badge
                    variant={svc.workMode === 'REMOTE' ? 'info' : 'warning'}
                  >
                    {svc.workMode} · {svc.city}
                  </Badge>
                  <Badge
                    variant={
                      svc.moderationStatus === 'APPROVED'
                        ? 'success'
                        : svc.moderationStatus === 'PENDING_REVIEW'
                          ? 'warning'
                          : 'error'
                    }
                  >
                    {svc.moderationStatus.replace('_', ' ')}
                  </Badge>
                  <Badge variant={svc.active ? 'brand' : 'neutral'} dot>
                    {svc.active ? 'Active & Discoverable' : 'Listing Paused'}
                  </Badge>
                </div>

                <h3 className="text-base font-bold text-[#242521]">
                  {svc.title}
                </h3>
                <p className="text-xs text-[#5A5C56] leading-relaxed line-clamp-2">
                  {svc.description}
                </p>

                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5A5C56]">
                  <span className="inline-flex items-center gap-1 font-extrabold text-[#242521]">
                    {formatINR(svc.priceInr)}{' '}
                    <span className="font-normal text-[#5A5C56]">
                      ({svc.pricingModel.replace('_', ' ')})
                    </span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5 text-[#38765A]" />
                    {svc.turnaroundLabel} SLA
                  </span>
                  <span>{svc.bookingsCount} direct bookings</span>
                </div>

                <div className="flex flex-wrap gap-1.5 pt-1">
                  {svc.deliverables.map((del) => (
                    <span
                      key={del}
                      className="inline-flex items-center gap-1 rounded-md bg-[#FAF9F6] border border-[#E2DED4] px-2 py-0.5 text-[11px] text-[#242521]"
                    >
                      <CheckCircle2 className="h-3 w-3 text-[#38765A]" />
                      {del}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-2 border-t md:border-t-0 md:border-l border-[#E2DED4] pt-3 md:pt-0 md:pl-5 shrink-0">
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    leftIcon={<Edit3 className="h-3.5 w-3.5" />}
                    onClick={() => handleOpenEditModal(svc)}
                  >
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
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
                  className="text-xs font-semibold text-[#38765A] hover:underline"
                >
                  View on Public Page →
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create / Edit Service Package Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={
          editingService
            ? 'Edit Service Package'
            : 'Publish Service Package (Engine 1)'
        }
        subtitle="Standardized offering with transparent INR pricing and locked deliverables."
        maxWidth="lg"
      >
        <form onSubmit={handleSaveService} className="space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
              Package Title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Complete GST Sales Data Clean-up & Summary Dashboard"
              className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm text-[#242521] focus:border-[#38765A] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                Category
              </label>
              <select
                value={selectedCatId}
                onChange={(e) => setSelectedCatId(e.target.value)}
                className="w-full rounded-lg border border-[#E2DED4] bg-white px-3 py-2 text-sm text-[#242521]"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                Work Mode
              </label>
              <select
                value={workMode}
                onChange={(e) => setWorkMode(e.target.value as WorkMode)}
                className="w-full rounded-lg border border-[#E2DED4] bg-white px-3 py-2 text-sm text-[#242521]"
              >
                <option value="REMOTE">Remote (Pan-India)</option>
                <option value="ONSITE">On-site Local ({worker.city})</option>
                <option value="HYBRID">Hybrid</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                Pricing Model
              </label>
              <select
                value={pricingModel}
                onChange={(e) =>
                  setPricingModel(e.target.value as PricingModel)
                }
                className="w-full rounded-lg border border-[#E2DED4] bg-white px-3 py-2 text-sm text-[#242521]"
              >
                <option value="FIXED">Fixed Package</option>
                <option value="HOURLY">Hourly Rate</option>
                <option value="PER_DAY">Per Day Rate</option>
                <option value="PER_UNIT">Per Unit / Item</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                Package Price (₹ INR)
              </label>
              <input
                type="number"
                min={100}
                step={50}
                required
                value={priceInr}
                onChange={(e) => setPriceInr(Number(e.target.value))}
                className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm font-semibold"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                Turnaround SLA
              </label>
              <input
                type="text"
                value={turnaroundLabel}
                onChange={(e) => setTurnaroundLabel(e.target.value)}
                placeholder="e.g. 24 Hours, 2 Days"
                className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
              Deliverables List (comma separated)
            </label>
            <input
              type="text"
              required
              value={deliverablesRaw}
              onChange={(e) => setDeliverablesRaw(e.target.value)}
              className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
              Cancellation Policy
            </label>
            <input
              type="text"
              value={cancellationPolicy}
              onChange={(e) => setCancellationPolicy(e.target.value)}
              className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm"
            />
          </div>

          {activeCategory.attributes.length > 0 && (
            <div className="rounded-xl border border-[#E2DED4] bg-[#FAF9F6] p-3 space-y-2">
              <p className="text-xs font-bold uppercase tracking-wider text-[#38765A]">
                Category-Specific Attributes ({activeCategory.name})
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {activeCategory.attributes.map((attr) => (
                  <div key={attr.key}>
                    <label className="block text-[11px] font-semibold text-[#5A5C56] mb-1">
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
                        className="w-full rounded-md border border-[#E2DED4] bg-white px-2 py-1 text-xs"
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
                        className="w-full rounded-md border border-[#E2DED4] bg-white px-2 py-1 text-xs"
                      />
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
              Detailed Scope Description
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm"
            />
          </div>

          {error && (
            <p className="text-xs font-semibold text-[#EF4444]">{error}</p>
          )}

          <div className="flex justify-end gap-2 pt-2 border-t border-[#E2DED4]">
            <Button
              type="button"
              variant="outline"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit">
              {editingService ? 'Save Package Updates' : 'Publish Package'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
