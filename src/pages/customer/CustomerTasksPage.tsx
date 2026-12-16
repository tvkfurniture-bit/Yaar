import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Briefcase,
  Calendar,
  CheckCircle2,
  Clock,
  CreditCard,
  ExternalLink,
  FileText,
  MapPin,
  PlusCircle,
  Star,
  Users,
} from 'lucide-react';
import { Booking, MarketplaceTask, TaskApplication } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useMarketplace } from '../../context/MarketplaceContext';
import { calculateUnitEconomics, formatINR } from '../../utils/currency';
import { formatShortDate, formatSlotLabel } from '../../utils/date';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Avatar } from '../../components/common/Avatar';
import { EscrowPaymentModal } from '../../components/booking/EscrowPaymentModal';

interface CustomerTasksPageProps {
  onNavigate: (path: string) => void;
}

export const CustomerTasksPage: React.FC<CustomerTasksPageProps> = ({
  onNavigate,
}) => {
  const { currentUser } = useAuth();
  const {
    tasks,
    applications,
    config,
    shortlistApplication,
    acceptQuotationAndCreateBooking,
  } = useMarketplace();

  // Active customer identifier (defaults to Rahul Sen demo ID)
  const customerId = useMemo(() => {
    if (currentUser?.role === 'CUSTOMER' || currentUser?.role === 'BUSINESS') {
      return currentUser.id;
    }
    return 'user-rahul';
  }, [currentUser]);

  // Tasks posted by this client
  const myTasks = useMemo(
    () => tasks.filter((t) => t.customerId === customerId),
    [tasks, customerId]
  );

  // Selected task whose quotation proposals are actively being inspected
  const [selectedTaskId, setSelectedTaskId] = useState<string>(
    myTasks[0]?.id ?? ''
  );

  // Modal escrow payment state when an application is accepted
  const [pendingEscrowBooking, setPendingEscrowBooking] =
    useState<Booking | null>(null);

  const selectedTask = useMemo(
    () =>
      myTasks.find((t) => t.id === selectedTaskId) ?? myTasks[0] ?? null,
    [myTasks, selectedTaskId]
  );

  const taskApplications = useMemo(
    () =>
      selectedTask
        ? applications.filter((a) => a.taskId === selectedTask.id)
        : [],
    [applications, selectedTask]
  );

  const handleAcceptProposal = (appId: string) => {
    const booking = acceptQuotationAndCreateBooking(appId);
    if (booking) {
      setPendingEscrowBooking(booking);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#242521]">
            My Posted Tasks &amp; Quotation Review
          </h1>
          <p className="text-xs sm:text-sm text-[#5A5C56] mt-0.5">
            Module 08: Side-by-side comparison of applicant quotes, ratings, and portfolio evidence before escrow locking.
          </p>
        </div>

        <Button
          leftIcon={<PlusCircle className="h-4 w-4" />}
          onClick={() => onNavigate('/customer/post-task')}
        >
          Post Another Requirement
        </Button>
      </div>

      {myTasks.length === 0 ? (
        <Card surface="sand" className="text-center py-12 space-y-3">
          <Briefcase className="h-8 w-8 text-[#5A5C56] mx-auto" />
          <h2 className="text-base font-bold text-[#242521]">
            No requirements posted yet.
          </h2>
          <p className="text-xs text-[#5A5C56] max-w-sm mx-auto">
            Use the 5-step interactive wizard to publish your digital or on-site requirements.
          </p>
          <Button size="sm" onClick={() => onNavigate('/customer/post-task')}>
            Launch Task Wizard
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column: List of Posted Tasks */}
          <div className="lg:col-span-5 space-y-3">
            <h2 className="text-xs font-bold uppercase tracking-wider text-[#5A5C56]">
              Select Requirement ({myTasks.length})
            </h2>

            {myTasks.map((t) => {
              const quotes = applications.filter((a) => a.taskId === t.id);
              const isSelected = selectedTask?.id === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setSelectedTaskId(t.id)}
                  className={[
                    'w-full text-left rounded-2xl border p-4 transition-all shadow-soft flex flex-col justify-between gap-2',
                    isSelected
                      ? 'border-[#38765A] bg-[#EBF3EF]/60 ring-1 ring-[#38765A]'
                      : 'border-[#E2DED4] bg-white hover:border-[#38765A]/40',
                  ].join(' ')}
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="brand">{t.categoryName}</Badge>
                      <Badge variant="neutral">{t.status}</Badge>
                    </div>
                    <h3 className="text-sm font-bold text-[#242521] line-clamp-1">
                      {t.title}
                    </h3>
                    <p className="text-xs text-[#5A5C56]">
                      {t.workMode} ({t.city}) · Budget: <strong>{formatINR(t.budgetInr)}</strong>
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#E2DED4] text-xs">
                    <span className="font-semibold text-[#38765A] inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" />
                      {quotes.length} quotation{quotes.length === 1 ? '' : 's'}
                    </span>
                    <span className="text-[11px] text-[#5A5C56]">
                      Target: {formatShortDate(t.scheduledDate)}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right Column: Detailed Proposal Review Pane */}
          <div className="lg:col-span-7 space-y-4">
            {selectedTask && (
              <>
                {/* Task Context Card */}
                <Card className="space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#E2DED4] pb-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant="brand">{selectedTask.categoryName}</Badge>
                        <Badge variant={selectedTask.workMode === 'REMOTE' ? 'info' : 'warning'}>
                          {selectedTask.workMode} · {selectedTask.city}
                        </Badge>
                      </div>
                      <h2 className="text-base sm:text-lg font-bold text-[#242521] mt-1">
                        {selectedTask.title}
                      </h2>
                    </div>

                    <div className="text-right">
                      <p className="text-lg font-extrabold text-[#242521]">
                        {formatINR(selectedTask.budgetInr)}
                      </p>
                      <p className="text-[11px] text-[#5A5C56]">
                        {selectedTask.budgetType.replace('_', ' ')}
                      </p>
                    </div>
                  </div>

                  <p className="text-xs text-[#5A5C56] leading-relaxed">
                    {selectedTask.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5A5C56] pt-1">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5 text-[#38765A]" />
                      Scheduled: {formatShortDate(selectedTask.scheduledDate)} (
                      {formatSlotLabel(selectedTask.slotBlock).split(' ')[0]})
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3.5 w-3.5 text-[#38765A]" />
                      {selectedTask.areaLabel}
                    </span>
                    <span>
                      Headcount: {selectedTask.assignedWorkerIds.length} / {selectedTask.headcountRequired}
                    </span>
                  </div>
                </Card>

                {/* Quotations List */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#242521]">
                      Received Quotation Proposals ({taskApplications.length})
                    </h3>
                    <span className="text-xs text-[#5A5C56]">
                      Side-by-side comparison
                    </span>
                  </div>

                  {taskApplications.length === 0 ? (
                    <Card surface="sand" className="text-center py-8 text-xs text-[#5A5C56]">
                      No worker quotations received for this task yet.
                      You can switch persona to Priya Sharma (Worker) to simulate submitting a quotation bid.
                    </Card>
                  ) : (
                    taskApplications.map((app) => {
                      const isAccepted = app.status === 'ACCEPTED';
                      const isShortlisted = app.status === 'SHORTLISTED';
                      return (
                        <Card
                          key={app.id}
                          className={[
                            'space-y-3.5 transition-all',
                            isAccepted
                              ? 'border-[#10B981] bg-emerald-50/20'
                              : isShortlisted
                                ? 'border-[#38765A] bg-[#EBF3EF]/40'
                                : '',
                          ].join(' ')}
                        >
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                            <div className="flex items-start gap-3">
                              <Avatar
                                src={app.workerAvatar}
                                name={app.workerName}
                                size="md"
                              />
                              <div>
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-bold text-[#242521]">
                                    {app.workerName}
                                  </span>
                                  <Badge
                                    variant={
                                      isAccepted
                                        ? 'success'
                                        : isShortlisted
                                          ? 'info'
                                          : 'neutral'
                                    }
                                  >
                                    {app.status}
                                  </Badge>
                                </div>
                                <div className="flex items-center gap-2 text-xs text-[#5A5C56] mt-0.5">
                                  <span className="inline-flex items-center gap-1 font-bold text-[#242521]">
                                    <Star className="h-3 w-3 fill-[#F59E0B] text-[#F59E0B]" />
                                    {app.workerRating.toFixed(2)}
                                  </span>
                                  <span>·</span>
                                  <span>Completion: {formatShortDate(app.expectedCompletionDate)}</span>
                                </div>
                              </div>
                            </div>

                            <div className="text-left sm:text-right shrink-0">
                              <p className="text-[11px] font-semibold text-[#5A5C56]">
                                Quoted Price
                              </p>
                              <p className="text-lg font-extrabold text-[#242521]">
                                {formatINR(app.quotedPriceInr)}
                              </p>
                            </div>
                          </div>

                          {/* Proposal Body */}
                          <div className="rounded-xl border border-[#E2DED4] bg-[#FAF9F6] p-3 text-xs text-[#242521] leading-relaxed">
                            <p className="font-semibold text-[#5A5C56] mb-1">
                              Proposal Message:
                            </p>
                            {app.proposalMessage}
                          </div>

                          {/* Actions */}
                          <div className="pt-2 border-t border-[#E2DED4] flex flex-wrap items-center justify-between gap-2">
                            <button
                              type="button"
                              onClick={() => onNavigate(`/p/${app.workerSlug}`)}
                              className="text-xs font-semibold text-[#38765A] hover:underline inline-flex items-center gap-1"
                            >
                              <span>View Verified Profile &amp; Reviews</span>
                              <ExternalLink className="h-3 w-3" />
                            </button>

                            {!isAccepted && (
                              <div className="flex items-center gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => shortlistApplication(app.id)}
                                >
                                  {isShortlisted ? 'Unshortlist' : 'Shortlist'}
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() => handleAcceptProposal(app.id)}
                                >
                                  Accept &amp; Fund Escrow
                                </Button>
                              </div>
                            )}

                            {isAccepted && (
                              <Badge
                                variant="success"
                                icon={<CheckCircle2 className="h-3.5 w-3.5" />}
                              >
                                Quotation Accepted · Scope Locked
                              </Badge>
                            )}
                          </div>
                        </Card>
                      );
                    })
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* Escrow Modal Triggered when Proposal is Accepted */}
      <EscrowPaymentModal
        booking={pendingEscrowBooking}
        isOpen={Boolean(pendingEscrowBooking)}
        onClose={() => setPendingEscrowBooking(null)}
      />
    </div>
  );
};
