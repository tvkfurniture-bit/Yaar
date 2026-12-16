import React, { useMemo, useState } from 'react';
import {
  Briefcase,
  Building2,
  Calendar,
  MapPin,
  PlusCircle,
  Search,
  Users,
} from 'lucide-react';
import { CityZone, MarketplaceTask, WorkMode } from '../../types';
import { useMarketplace } from '../../context/MarketplaceContext';
import { formatINR } from '../../utils/currency';
import { formatShortDate, formatSlotLabel } from '../../utils/date';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { QuotationDrawer } from '../../components/booking/QuotationDrawer';

interface TasksPageProps {
  onNavigate: (path: string) => void;
}

export const TasksPage: React.FC<TasksPageProps> = ({ onNavigate }) => {
  const { tasks, applications } = useMarketplace();

  const [query, setQuery] = useState('');
  const [cityFilter, setCityFilter] = useState<'ALL' | CityZone>('ALL');
  const [modeFilter, setModeFilter] = useState<'ALL' | WorkMode>('ALL');
  const [onlyB2B, setOnlyB2B] = useState(false);
  const [selectedTask, setSelectedTask] = useState<MarketplaceTask | null>(
    null
  );

  const filteredTasks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tasks
      .filter((t) => t.moderationStatus === 'APPROVED' && t.status !== 'CLOSED')
      .filter((t) => (cityFilter === 'ALL' ? true : t.city === cityFilter))
      .filter((t) => (modeFilter === 'ALL' ? true : t.workMode === modeFilter))
      .filter((t) => (onlyB2B ? t.isBusinessShift : true))
      .filter((t) => {
        if (!q) return true;
        return (
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.categoryName.toLowerCase().includes(q) ||
          t.skillsRequired.some((sk) => sk.toLowerCase().includes(q))
        );
      });
  }, [tasks, query, cityFilter, modeFilter, onlyB2B]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <Badge variant="info" className="mb-2">
            Engine 2 · Open Task Board
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#242521]">
            Browse Open Tasks &amp; Shifts
          </h1>
          <p className="text-sm text-[#5A5C56] mt-1">
            Submit custom quotations with ₹0 application fees. Protected by
            HIREME milestone escrow.
          </p>
        </div>

        <Button
          leftIcon={<PlusCircle className="h-4 w-4" />}
          onClick={() => onNavigate('/customer/post-task')}
        >
          Post a Task
        </Button>
      </div>

      {/* Filters */}
      <Card padding="md" className="space-y-3">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="md:col-span-2 flex items-center gap-2 rounded-xl border border-[#E2DED4] bg-[#FAF9F6] px-3 py-2">
            <Search className="h-4 w-4 text-[#38765A] shrink-0" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search Excel, Figma, Retail, Event coordination..."
              className="w-full bg-transparent text-sm text-[#242521] focus:outline-none"
            />
          </div>

          <select
            value={cityFilter}
            onChange={(e) =>
              setCityFilter(e.target.value as 'ALL' | CityZone)
            }
            aria-label="Filter tasks by city"
            className="rounded-xl border border-[#E2DED4] bg-white px-3 py-2 text-sm font-medium text-[#242521]"
          >
            <option value="ALL">All Cities &amp; Remote</option>
            <option value="Remote">Remote (Pan-India)</option>
            <option value="Kolkata">Kolkata</option>
            <option value="Bengaluru">Bengaluru</option>
            <option value="Pune">Pune</option>
          </select>

          <select
            value={modeFilter}
            onChange={(e) =>
              setModeFilter(e.target.value as 'ALL' | WorkMode)
            }
            aria-label="Filter tasks by work mode"
            className="rounded-xl border border-[#E2DED4] bg-white px-3 py-2 text-sm font-medium text-[#242521]"
          >
            <option value="ALL">Digital &amp; Physical</option>
            <option value="REMOTE">Digital / Remote</option>
            <option value="ONSITE">On-Site Local</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E2DED4] text-xs">
          <label className="inline-flex items-center gap-2 font-semibold text-[#242521] cursor-pointer">
            <input
              type="checkbox"
              checked={onlyB2B}
              onChange={(e) => setOnlyB2B(e.target.checked)}
              className="h-4 w-4 rounded border-[#E2DED4] accent-[#38765A]"
            />
            <span>Show B2B Workforce Shifts Only</span>
          </label>
          <span className="text-[#5A5C56]">
            Showing <strong className="text-[#242521]">{filteredTasks.length}</strong>{' '}
            active opportunities
          </span>
        </div>
      </Card>

      {/* Task List */}
      {filteredTasks.length === 0 ? (
        <Card surface="sand" className="text-center py-12 space-y-3">
          <p className="text-base font-bold text-[#242521]">
            No active tasks match your current filters.
          </p>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setQuery('');
              setCityFilter('ALL');
              setModeFilter('ALL');
              setOnlyB2B(false);
            }}
          >
            Clear Filters
          </Button>
        </Card>
      ) : (
        <div className="space-y-4">
          {filteredTasks.map((task) => {
            const quoteCount = applications.filter(
              (a) => a.taskId === task.id
            ).length;

            return (
              <Card key={task.id} className="space-y-4">
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-2 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge
                        variant={task.isBusinessShift ? 'warning' : 'brand'}
                        icon={
                          task.isBusinessShift ? (
                            <Building2 className="h-3 w-3" />
                          ) : (
                            <Briefcase className="h-3 w-3" />
                          )
                        }
                      >
                        {task.isBusinessShift
                          ? 'B2B Workforce Shift'
                          : task.categoryName}
                      </Badge>
                      <Badge
                        variant={task.workMode === 'REMOTE' ? 'info' : 'neutral'}
                      >
                        {task.workMode} · {task.city}
                      </Badge>
                      <Badge variant="neutral">{task.status}</Badge>
                    </div>

                    <h2 className="text-lg font-bold text-[#242521]">
                      {task.title}
                    </h2>
                    <p className="text-sm text-[#5A5C56] leading-relaxed">
                      {task.description}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[#5A5C56] pt-1">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#38765A]" />
                        {task.areaLabel}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5 text-[#38765A]" />
                        {formatShortDate(task.scheduledDate)} ·{' '}
                        {formatSlotLabel(task.slotBlock).split(' ')[0]}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-[#242521]">
                        <Users className="h-3.5 w-3.5 text-[#38765A]" />
                        {task.assignedWorkerIds.length} / {task.headcountRequired}{' '}
                        filled
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {task.skillsRequired.map((skill) => (
                        <span
                          key={skill}
                          className="rounded-md bg-[#FAF9F6] border border-[#E2DED4] px-2 py-0.5 text-[11px] font-medium text-[#242521]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="lg:w-60 shrink-0 flex flex-col sm:flex-row lg:flex-col justify-between items-start sm:items-center lg:items-end gap-3 border-t lg:border-t-0 lg:border-l border-[#E2DED4] pt-3 lg:pt-0 lg:pl-5">
                    <div className="lg:text-right">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-[#5A5C56]">
                        {task.budgetType === 'PER_DAY'
                          ? 'Rate / Day / Worker'
                          : 'Total Task Budget'}
                      </p>
                      <p className="text-2xl font-extrabold text-[#242521]">
                        {formatINR(task.budgetInr)}
                      </p>
                      <p className="text-[11px] text-[#5A5C56] mt-0.5">
                        Posted by {task.customerName} · {quoteCount} quote
                        {quoteCount === 1 ? '' : 's'}
                      </p>
                    </div>

                    <Button
                      fullWidth
                      disabled={task.status === 'ASSIGNED'}
                      onClick={() => setSelectedTask(task)}
                    >
                      {task.status === 'ASSIGNED'
                        ? 'Position Filled'
                        : 'Submit Quotation (₹0 Fee)'}
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <QuotationDrawer
        task={selectedTask}
        isOpen={Boolean(selectedTask)}
        onClose={() => setSelectedTask(null)}
      />
    </div>
  );
};
