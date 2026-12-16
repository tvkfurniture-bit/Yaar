import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  Clock,
  Filter,
  MapPin,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { MarketplaceTask, TaskApplication } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useMarketplace } from '../../context/MarketplaceContext';
import { formatINR } from '../../utils/currency';
import { formatShortDate, formatSlotLabel } from '../../utils/date';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Tabs } from '../../components/common/Tabs';
import { QuotationDrawer } from '../../components/booking/QuotationDrawer';

interface WorkerTasksFeedPageProps {
  onNavigate: (path: string) => void;
}

type TaskViewTab = 'MATCHING' | 'MY_APPLICATIONS' | 'ALL_OPEN';

export const WorkerTasksFeedPage: React.FC<WorkerTasksFeedPageProps> = ({
  onNavigate,
}) => {
  const { currentUser } = useAuth();
  const { users, tasks, applications } = useMarketplace();

  // Active worker record
  const worker = useMemo(() => {
    if (currentUser?.workerProfile) return currentUser;
    return users.find((u) => u.id === 'user-priya') ?? users[0];
  }, [currentUser, users]);

  const profile = worker?.workerProfile;

  const [activeTab, setActiveTab] = useState<TaskViewTab>('MATCHING');
  const [query, setQuery] = useState('');
  const [selectedTask, setSelectedTask] = useState<MarketplaceTask | null>(
    null
  );

  // My submitted applications
  const myApplications = useMemo(
    () =>
      worker
        ? applications.filter((a) => a.workerId === worker.id)
        : [],
    [applications, worker]
  );

  // Map of tasks applied by this worker
  const appliedTaskIds = useMemo(
    () => new Set(myApplications.map((a) => a.taskId)),
    [myApplications]
  );

  // Algorithmic matching filter (matches worker skills or city/remote zone)
  const matchingTasks = useMemo(() => {
    if (!profile) return [];
    return tasks
      .filter((t) => t.status !== 'CLOSED' && t.moderationStatus === 'APPROVED')
      .filter((t) =>
        t.workMode === 'REMOTE'
          ? profile.availability.mode !== 'ONSITE'
          : t.city === worker.city || profile.availability.mode === 'HYBRID'
      )
      .filter((t) => {
        const q = query.trim().toLowerCase();
        if (!q) return true;
        return (
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q) ||
          t.skillsRequired.some((sk) => sk.toLowerCase().includes(q))
        );
      });
  }, [tasks, profile, worker, query]);

  const allOpenTasks = useMemo(() => {
    return tasks
      .filter((t) => t.status !== 'CLOSED' && t.moderationStatus === 'APPROVED')
      .filter((t) => {
        const q = query.trim().toLowerCase();
        if (!q) return true;
        return (
          t.title.toLowerCase().includes(q) ||
          t.description.toLowerCase().includes(q)
        );
      });
  }, [tasks, query]);

  if (!worker || !profile) {
    return (
      <Card surface="sand" className="text-center py-12">
        <p className="text-base font-bold text-[#242521]">
          No worker profile active.
        </p>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#242521]">
              Available Tasks &amp; Quotations Pipeline
            </h1>
            <Badge variant="brand">₹0 Application Fee</Badge>
          </div>
          <p className="text-xs sm:text-sm text-[#5A5C56] mt-0.5">
            Quote directly on customer requirements and B2B workforce shifts. No token burns or hidden bidding fees.
          </p>
        </div>

        <Tabs<TaskViewTab>
          activeTab={activeTab}
          onChange={setActiveTab}
          tabs={[
            {
              id: 'MATCHING',
              label: 'Matching Tasks',
              count: matchingTasks.length,
            },
            {
              id: 'MY_APPLICATIONS',
              label: 'My Pipeline',
              count: myApplications.length,
            },
            {
              id: 'ALL_OPEN',
              label: 'All Opportunities',
              count: allOpenTasks.length,
            },
          ]}
        />
      </div>

      {/* Search Bar */}
      <div className="flex items-center gap-2 rounded-xl border border-[#E2DED4] bg-white px-3.5 py-2 shadow-soft">
        <Search className="h-4 w-4 text-[#38765A] shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter by skill, customer, or deliverable (e.g. Excel, Tally, Badge printing)..."
          className="w-full text-sm text-[#242521] focus:outline-none"
        />
      </div>

      {/* Tab: Matching Tasks & All Open Tasks */}
      {(activeTab === 'MATCHING' || activeTab === 'ALL_OPEN') && (
        <div className="space-y-4">
          {(activeTab === 'MATCHING' ? matchingTasks : allOpenTasks).length ===
          0 ? (
            <Card surface="sand" className="text-center py-12 space-y-2">
              <Briefcase className="h-8 w-8 text-[#5A5C56] mx-auto" />
              <p className="text-sm font-bold text-[#242521]">
                No tasks match your search right now.
              </p>
              <p className="text-xs text-[#5A5C56]">
                Make sure your skills and city zone are up to date on your profile.
              </p>
            </Card>
          ) : (
            (activeTab === 'MATCHING' ? matchingTasks : allOpenTasks).map((task) => {
              const alreadyApplied = appliedTaskIds.has(task.id);
              return (
                <Card key={task.id} className="space-y-3">
                  <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                    <div className="space-y-1.5 flex-1">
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
                        <Badge variant={task.workMode === 'REMOTE' ? 'info' : 'neutral'}>
                          {task.workMode} · {task.city}
                        </Badge>
                        {alreadyApplied && (
                          <Badge variant="success" icon={<CheckCircle2 className="h-3 w-3" />}>
                            Quotation Submitted
                          </Badge>
                        )}
                      </div>

                      <h2 className="text-base font-bold text-[#242521]">
                        {task.title}
                      </h2>
                      <p className="text-xs text-[#5A5C56] leading-relaxed line-clamp-2">
                        {task.description}
                      </p>

                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5A5C56] pt-1">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-[#38765A]" />
                          {task.areaLabel}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5 text-[#38765A]" />
                          {formatShortDate(task.scheduledDate)} ·{' '}
                          {formatSlotLabel(task.slotBlock).split(' ')[0]}
                        </span>
                        <span>
                          Customer: <strong>{task.customerName}</strong>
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

                    <div className="md:w-56 shrink-0 flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-3 border-t md:border-t-0 md:border-l border-[#E2DED4] pt-3 md:pt-0 md:pl-5">
                      <div className="md:text-right">
                        <p className="text-[11px] font-semibold uppercase text-[#5A5C56]">
                          Budget ({task.budgetType.replace('_', ' ')})
                        </p>
                        <p className="text-xl font-extrabold text-[#242521]">
                          {formatINR(task.budgetInr)}
                        </p>
                        <p className="text-[10px] text-[#38765A] font-semibold mt-0.5">
                          Net ~{formatINR(Math.round(task.budgetInr * 0.9))}
                        </p>
                      </div>

                      <Button
                        size="sm"
                        fullWidth
                        disabled={alreadyApplied}
                        onClick={() => setSelectedTask(task)}
                      >
                        {alreadyApplied ? 'Quotation Sent' : 'Submit Quotation'}
                      </Button>
                    </div>
                  </div>
                </Card>
              );
            })
          )}
        </div>
      )}

      {/* Tab: My Applications Pipeline */}
      {activeTab === 'MY_APPLICATIONS' && (
        <div className="space-y-4">
          {myApplications.length === 0 ? (
            <Card surface="sand" className="text-center py-12 space-y-2">
              <p className="text-sm font-bold text-[#242521]">
                No applications submitted yet.
              </p>
              <p className="text-xs text-[#5A5C56]">
                Browse matching opportunities and submit bids with zero fees.
              </p>
            </Card>
          ) : (
            myApplications.map((app) => {
              const task = tasks.find((t) => t.id === app.taskId);
              return (
                <Card key={app.id} className="space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge
                          variant={
                            app.status === 'ACCEPTED'
                              ? 'success'
                              : app.status === 'SHORTLISTED'
                                ? 'info'
                                : 'neutral'
                          }
                        >
                          Pipeline: {app.status}
                        </Badge>
                        <span className="text-xs text-[#5A5C56]">
                          Submitted {formatShortDate(app.submittedAt)}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-[#242521] mt-1">
                        {task?.title ?? 'Task Requirement'}
                      </h3>
                      <p className="text-xs text-[#5A5C56] mt-0.5">
                        Client: {task?.customerName} · Target Completion:{' '}
                        {formatShortDate(app.expectedCompletionDate)}
                      </p>
                    </div>

                    <div className="text-left sm:text-right shrink-0">
                      <p className="text-xs font-semibold text-[#5A5C56]">
                        Quoted Price
                      </p>
                      <p className="text-lg font-extrabold text-[#242521]">
                        {formatINR(app.quotedPriceInr)}
                      </p>
                      <p className="text-[11px] text-[#38765A] font-semibold">
                        Net Payout: ~{formatINR(Math.round(app.quotedPriceInr * 0.9))}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-xl bg-[#FAF9F6] border border-[#E2DED4] p-3 text-xs text-[#242521]">
                    <p className="font-semibold text-[#5A5C56] mb-0.5">
                      Your Proposal:
                    </p>
                    <p className="leading-relaxed">{app.proposalMessage}</p>
                  </div>
                </Card>
              );
            })
          )}
        </div>
      )}

      {/* Worker Protection Charter Footer */}
      <Card surface="tint" className="flex items-center gap-3 text-xs text-[#244E3B]">
        <ShieldCheck className="h-5 w-5 text-[#38765A] shrink-0" />
        <div>
          <strong>HIREME Zero Application Fee Charter:</strong> Unlike legacy
          freelance platforms, you never spend tokens or cash to submit quotations.
          Platform fees are deducted only when you earn.
        </div>
      </Card>

      <QuotationDrawer
        task={selectedTask}
        isOpen={Boolean(selectedTask)}
        onClose={() => setSelectedTask(null)}
      />
    </div>
  );
};
