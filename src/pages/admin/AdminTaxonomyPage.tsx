import React, { useState } from 'react';
import {
  CheckCircle2,
  Code2,
  Eye,
  EyeOff,
  FolderPlus,
  Layers,
  PlusCircle,
  Sparkles,
  Tags,
} from 'lucide-react';
import {
  AttributeInputType,
  CategoryAttributeSchema,
  CategoryDefinition,
  CategoryTrack,
} from '../../types';
import { useMarketplace } from '../../context/MarketplaceContext';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Modal } from '../../components/common/Modal';

interface AdminTaxonomyPageProps {
  onNavigate: (path: string) => void;
}

export const AdminTaxonomyPage: React.FC<AdminTaxonomyPageProps> = ({
  onNavigate,
}) => {
  const { categories, addCategory, toggleCategoryActive } = useMarketplace();

  // Create Category Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [name, setName] = useState('');
  const [track, setTrack] = useState<CategoryTrack>('DIGITAL');
  const [description, setDescription] = useState('');
  const [subcategoriesRaw, setSubcategoriesRaw] = useState('');

  // Attribute builder state for new category
  const [attrKey, setAttrKey] = useState('');
  const [attrLabel, setAttrLabel] = useState('');
  const [attrType, setAttrType] = useState<AttributeInputType>('text');
  const [attrOptionsRaw, setAttrOptionsRaw] = useState('');
  const [attributesList, setAttributesList] = useState<CategoryAttributeSchema[]>(
    []
  );
  const [error, setError] = useState('');

  const handleAddAttribute = () => {
    if (!attrKey.trim() || !attrLabel.trim()) return;
    const options =
      attrType === 'select' && attrOptionsRaw.trim()
        ? attrOptionsRaw.split(',').map((o) => o.trim()).filter(Boolean)
        : undefined;

    setAttributesList((prev) => [
      ...prev,
      {
        key: attrKey.trim().replace(/\s+/g, '_').toLowerCase(),
        label: attrLabel.trim(),
        type: attrType,
        options,
        required: true,
      },
    ]);

    setAttrKey('');
    setAttrLabel('');
    setAttrType('text');
    setAttrOptionsRaw('');
  };

  const handleCreateCategory = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !description.trim()) {
      setError('Please provide a category name and description.');
      return;
    }

    const subcategories = subcategoriesRaw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    addCategory({
      id: `cat-${Date.now()}`,
      name: name.trim(),
      track,
      iconName: track === 'DIGITAL' ? 'Code2' : 'Briefcase',
      description: description.trim(),
      subcategories:
        subcategories.length > 0 ? subcategories : ['General Delivery'],
      attributes: attributesList,
      active: true,
    });

    setName('');
    setDescription('');
    setSubcategoriesRaw('');
    setAttributesList([]);
    setError('');
    setModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#242521]">
              Dynamic Category Taxonomy &amp; Schemas
            </h1>
            <Badge variant="brand">Schema Engine Live</Badge>
          </div>
          <p className="text-xs sm:text-sm text-[#5A5C56] mt-0.5">
            Module 03: Non-hardcoded category architecture. Custom attributes render dynamically across worker services &amp; customer task wizards.
          </p>
        </div>

        <Button
          leftIcon={<FolderPlus className="h-4 w-4" />}
          onClick={() => setModalOpen(true)}
        >
          Add New Category
        </Button>
      </div>

      {/* Category Definitions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {categories.map((cat) => (
          <Card key={cat.id} className="space-y-4 flex flex-col justify-between">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <Badge variant={cat.track === 'DIGITAL' ? 'info' : 'warning'}>
                      {cat.track.replace('_', ' ')}
                    </Badge>
                    <Badge variant={cat.active ? 'success' : 'neutral'} dot>
                      {cat.active ? 'Active in Directory' : 'Disabled'}
                    </Badge>
                  </div>
                  <h2 className="text-base font-bold text-[#242521] mt-1.5">
                    {cat.name}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => toggleCategoryActive(cat.id)}
                  title={cat.active ? 'Disable category' : 'Enable category'}
                  className="rounded-lg p-1.5 text-[#5A5C56] hover:bg-[#F0EDE5]"
                >
                  {cat.active ? (
                    <Eye className="h-4 w-4 text-[#38765A]" />
                  ) : (
                    <EyeOff className="h-4 w-4 text-[#9CA3AF]" />
                  )}
                </button>
              </div>

              <p className="text-xs text-[#5A5C56] leading-relaxed">
                {cat.description}
              </p>

              {/* Subcategories */}
              <div>
                <p className="text-[11px] font-bold uppercase text-[#5A5C56] mb-1">
                  Subcategories ({cat.subcategories.length})
                </p>
                <div className="flex flex-wrap gap-1">
                  {cat.subcategories.map((sub) => (
                    <span
                      key={sub}
                      className="rounded-md bg-[#FAF9F6] border border-[#E2DED4] px-2 py-0.5 text-[11px] text-[#242521]"
                    >
                      {sub}
                    </span>
                  ))}
                </div>
              </div>

              {/* Dynamic Attribute Schemas */}
              <div className="rounded-xl border border-[#E2DED4] bg-[#FAF9F6] p-3 space-y-1.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#38765A] flex items-center gap-1.5">
                  <Tags className="h-3 w-3" />
                  Dynamic Form Attributes ({cat.attributes.length})
                </p>
                {cat.attributes.length === 0 ? (
                  <p className="text-[11px] text-[#9CA3AF] italic">
                    Standard scope only. No custom attributes required.
                  </p>
                ) : (
                  <div className="space-y-1">
                    {cat.attributes.map((attr) => (
                      <div
                        key={attr.key}
                        className="flex items-center justify-between text-[11px] text-[#242521] bg-white rounded-md px-2 py-1 border border-[#E2DED4]"
                      >
                        <span className="font-semibold">{attr.label}</span>
                        <span className="font-mono text-[#5A5C56]">
                          type: {attr.type}
                          {attr.options ? ` (${attr.options.length} options)` : ''}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="pt-2 border-t border-[#E2DED4] flex items-center justify-between text-xs text-[#5A5C56]">
              <span className="font-mono text-[10px]">ID: {cat.id}</span>
              <span className="font-semibold text-[#38765A]">
                Schema Validated
              </span>
            </div>
          </Card>
        ))}
      </div>

      {/* Add Category Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Create Category with Dynamic Schema"
        subtitle="Define new marketplace domain taxonomy and runtime attribute fields."
        maxWidth="lg"
      >
        <form onSubmit={handleCreateCategory} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                Category Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Legal &amp; GST Advisory"
                className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm text-[#242521] focus:border-[#38765A] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
                Track
              </label>
              <select
                value={track}
                onChange={(e) => setTrack(e.target.value as CategoryTrack)}
                className="w-full rounded-lg border border-[#E2DED4] bg-white px-3 py-2 text-sm text-[#242521]"
              >
                <option value="DIGITAL">Digital / Remote</option>
                <option value="HOME_LOCAL">Home &amp; Local Physical</option>
                <option value="BUSINESS_SUPPORT">Business Support</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
              Description
            </label>
            <textarea
              rows={2}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explain the work types and standards for this category..."
              className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm text-[#242521] focus:border-[#38765A] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase text-[#5A5C56] mb-1">
              Subcategories (comma separated)
            </label>
            <input
              type="text"
              value={subcategoriesRaw}
              onChange={(e) => setSubcategoriesRaw(e.target.value)}
              placeholder="e.g. Tax Filing, Audit, Trademark"
              className="w-full rounded-lg border border-[#E2DED4] px-3 py-2 text-sm"
            />
          </div>

          {/* Dynamic Attribute Builder */}
          <div className="rounded-xl border border-[#E2DED4] bg-[#FAF9F6] p-3.5 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-[#38765A]">
              Dynamic Attribute Schema Builder
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <input
                type="text"
                placeholder="Field Key (e.g. license_id)"
                value={attrKey}
                onChange={(e) => setAttrKey(e.target.value)}
                className="rounded-lg border border-[#E2DED4] bg-white px-2.5 py-1.5 text-xs"
              />
              <input
                type="text"
                placeholder="Label (e.g. Bar License #)"
                value={attrLabel}
                onChange={(e) => setAttrLabel(e.target.value)}
                className="rounded-lg border border-[#E2DED4] bg-white px-2.5 py-1.5 text-xs"
              />
              <select
                value={attrType}
                onChange={(e) =>
                  setAttrType(e.target.value as AttributeInputType)
                }
                className="rounded-lg border border-[#E2DED4] bg-white px-2.5 py-1.5 text-xs"
              >
                <option value="text">Text Input</option>
                <option value="number">Number</option>
                <option value="select">Dropdown Select</option>
              </select>
            </div>

            {attrType === 'select' && (
              <input
                type="text"
                placeholder="Dropdown options (comma separated, e.g. Option A, Option B)"
                value={attrOptionsRaw}
                onChange={(e) => setAttrOptionsRaw(e.target.value)}
                className="w-full rounded-lg border border-[#E2DED4] bg-white px-2.5 py-1.5 text-xs"
              />
            )}

            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleAddAttribute}
            >
              Add Attribute Field to Schema
            </Button>

            {attributesList.length > 0 && (
              <div className="space-y-1 pt-1">
                {attributesList.map((a, idx) => (
                  <div
                    key={a.key}
                    className="flex items-center justify-between bg-white border border-[#E2DED4] rounded-md px-2 py-1 text-xs"
                  >
                    <span>
                      {a.label} ({a.key})
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setAttributesList((prev) =>
                          prev.filter((_, i) => i !== idx)
                        )
                      }
                      className="text-red-600 font-bold text-xs"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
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
            <Button type="submit">Publish Category Schema</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
