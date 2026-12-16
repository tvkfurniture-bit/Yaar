import React, { useState } from 'react';
import { Award, CheckCircle2, FolderOpen, ImageOff } from 'lucide-react';
import { PortfolioItem } from '../../types';
import { formatShortDate } from '../../utils/date';
import { Badge } from '../common/Badge';
import { Card } from '../common/Card';
import { Tabs } from '../common/Tabs';

interface PortfolioGalleryProps {
  items: PortfolioItem[];
  emptyMessage?: string;
}

type PortfolioFilter = 'ALL' | 'VERIFIED' | 'SELF';

export const PortfolioGallery: React.FC<PortfolioGalleryProps> = ({
  items,
  emptyMessage = 'No portfolio evidence uploaded yet.',
}) => {
  const [filter, setFilter] = useState<PortfolioFilter>('ALL');
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const verifiedCount = items.filter((i) => i.verifiedByPlatform).length;
  const selfCount = items.filter((i) => !i.verifiedByPlatform).length;

  const filteredItems = items.filter((item) => {
    if (filter === 'VERIFIED') return item.verifiedByPlatform;
    if (filter === 'SELF') return !item.verifiedByPlatform;
    return true;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-[#242521]">
            Portfolio &amp; Work Evidence
          </h2>
          <p className="text-xs text-[#5A5C56]">
            Distinguishes platform-verified delivery artifacts from self-uploaded
            samples.
          </p>
        </div>

        <Tabs<PortfolioFilter>
          activeTab={filter}
          onChange={setFilter}
          tabs={[
            { id: 'ALL', label: 'All', count: items.length },
            {
              id: 'VERIFIED',
              label: 'Platform Verified',
              count: verifiedCount,
            },
            { id: 'SELF', label: 'Self Uploaded', count: selfCount },
          ]}
        />
      </div>

      {filteredItems.length === 0 ? (
        <Card surface="sand" className="text-center py-8">
          <FolderOpen className="h-8 w-8 text-[#5A5C56] mx-auto mb-2" />
          <p className="text-sm font-medium text-[#5A5C56]">{emptyMessage}</p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredItems.map((item) => {
            const isBroken = brokenImages[item.id];
            return (
              <Card key={item.id} padding="none" className="overflow-hidden">
                <div className="relative h-44 bg-[#F0EDE5]">
                  {!isBroken ? (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      onError={() =>
                        setBrokenImages((prev) => ({
                          ...prev,
                          [item.id]: true,
                        }))
                      }
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="h-full w-full flex flex-col items-center justify-center text-[#5A5C56] text-xs gap-1">
                      <ImageOff className="h-6 w-6" />
                      <span>Preview unavailable</span>
                    </div>
                  )}
                  <div className="absolute top-3 left-3">
                    {item.verifiedByPlatform ? (
                      <Badge
                        variant="info"
                        icon={<CheckCircle2 className="h-3 w-3" />}
                      >
                        Platform Verified
                      </Badge>
                    ) : (
                      <Badge
                        variant="neutral"
                        icon={<Award className="h-3 w-3" />}
                      >
                        Self Uploaded
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="p-4 space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[#5A5C56]">
                    <span className="font-semibold text-[#38765A]">
                      {item.category}
                    </span>
                    <span>{formatShortDate(item.createdAt)}</span>
                  </div>
                  <h3 className="text-sm font-bold text-[#242521]">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#5A5C56] leading-relaxed">
                    {item.summary}
                  </p>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
