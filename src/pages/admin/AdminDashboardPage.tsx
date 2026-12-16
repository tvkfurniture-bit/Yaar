import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  CheckCircle2,
  DollarSign,
  Eye,
  IndianRupee,
  PauseCircle,
  PlayCircle,
  Scale,
  ShieldAlert,
  ShieldCheck,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  Booking,
  LedgerEntry,
  ModerationStatus,
  ServicePackage,
  User,
} from '../../types';
import { useMarketplace } from '../../context/MarketplaceContext';
import { formatINR } from '../../utils/currency';
import { formatShortDate } from '../../utils/date';
import { Badge, getEscrowBadgeVariant } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Avatar } from '../../components/common/Avatar';
import { Tabs } from '../../components/common/Tabs';

interface AdminDashboardPageProps {
  onNavigate: (path: string) => void;
}

type AdminViewTab = 'USERS' | 'SERVICES_MODERATION' | 'LEDGER_AUDIT';

export const AdminDashboardPage: React.FC<AdminDashboardPageProps> = ({
  onNavigate,
}) => {
  const {
    users,
    services,
    tasks,
    bookings,
    ledger,
    disputes,
    kycQueue,
    config,
    toggleUserSuspended,
    moderateService,
    updateConfig,
  } = useMarketplace();

  const [activeTab, setActiveTab] = useState<AdminViewTab>('USERS');
  const [userRoleFilter, setUserRoleFilter] = useState<string>('ALL');

  // Marketplace KPIs
  const totalGMV = useMemo(
    () => ledger.reduce((sum, item) => sum + item.grossAmountInr, 0),
    [ledger]
  );

  const totalPlatformRevenue = useMemo(
    () => ledger.reduce((sum, item) => sum + item.platformFeeInr, 0),
    [ledger]
  );

  const activeWorkerSupply = useMemo(
    () =>
      users.filter(
        (u) =>
          u.role === 'WORKER' &&
          !u.suspended &&
          u.workerProfile?.availability.isOnline
      ).length,
    [users]
  );

  const totalTasks = tasks.length;
  const assignedTasks = tasks.filter(
    (t) => t.status === 'ASSIGNED' || t.status === 'IN_SELECTION'
  ).length;
  const fillRatePercent =
    totalTasks > 0 ? Math.round((assignedTasks / totalTasks) * 100) : 0;

  const pendingKycCount = kycQueue.filter((k) => k.status === 'PENDING').length;
  const openDisputesCount = disputes.filter((d) => d.status === 'OPEN').length;

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      if (userRoleFilter === 'ALL') return true;
      return u.role === userRoleFilter;
    });
  }, [users, userRoleFilter]);

  const pendingServices = useMemo(() => {
    return services.filter((s) => s.moderationStatus === 'PENDING_REVIEW');
  }, [services]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#242521]">
              Platform Overview &amp; Marketplace KPIs
            </h1>
            <Badge variant="brand">Admin Superuser Desk</Badge>
          </div>
          <p className="text-xs sm:text-sm text-[#5A5C56] mt-0.5">
            Module 10 &amp; 13: Real-time governance over three commercial engines, user accounts, and double-entry settlements.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => onNavigate('/admin/verification')}
          >
            KYC Queue ({pendingKycCount})
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onNavigate('/admin/disputes')}
          >
            Disputes ({openDisputesCount})
          </Button>
        </div>
      </div>

      {/* KPI Metrics Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <div className="flex items-center justify-between text-[#5A5C56]">
            <span className="text-xs font-bold uppercase tracking-wider">
              Gross Marketplace GMV
            </span>
            <IndianRupee className="h-4 w-4 text-[#38765A]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#242521]">
            {formatINR(totalGMV)}
          </p>
          <p className="mt-0.5 text-[11px] text-[#38765A] font-semibold flex items-center gap-1">
            <TrendingUp className="h-3 w-3" /> All engine bookings
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between text-[#5A5C56]">
            <span className="text-xs font-bold uppercase tracking-wider">
              Platform Revenue ({Math.round(config.commissionRate * 100)}%)
            </span>
            <ArrowUpRight className="h-4 w-4 text-[#10B981]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#38765A]">
            {formatINR(totalPlatformRevenue)}
          </p>
          <p className="mt-0.5 text-[11px] text-[#5A5C56]">
            Net commission earned
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between text-[#5A5C56]">
            <span className="text-xs font-bold uppercase tracking-wider">
              Active Supply (Online)
            </span>
            <Users className="h-4 w-4 text-[#38765A]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#242521]">
            {activeWorkerSupply}
          </p>
          <p className="mt-0.5 text-[11px] text-[#5A5C56]">
            Ready for instant dispatch
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between text-[#5A5C56]">
            <span className="text-xs font-bold uppercase tracking-wider">
              Task Fill Rate
            </span>
            <CheckCircle2 className="h-4 w-4 text-[#38765A]" />
          </div>
          <p className="mt-2 text-2xl font-extrabold text-[#242521]">
            {fillRatePercent}%
          </p>
          <p className="mt-0.5 text-[11px] text-[#5A5C56]">
            Median to first bid: ~18 mins
          </p>
        </Card>
      </div>

      {/* Dynamic Commission & City Activation Controls */}
      <Card padding="md" className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#E2DED4] pb-3">
          <div>
            <h2 className="text-sm font-bold text-[#242521]">
              Live Engine Configuration Flags
            </h2>
            <p className="text-xs text-[#5A5C56]">
              Adjust platform commission rate (8%–15%) and toggle active physical city clusters.
            </p>
          </div>
          <Badge variant="brand">
            Current Fee: {Math.round(config.commissionRate * 100)}%
          </Badge>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
          <div>
            <label className="block font-semibold text-[#5A5C56] mb-1">
              Platform Commission Rate
            </label>
            <select
              value={config.commissionRate}
              onChange={(e) =>
                updateConfig({ commissionRate: Number(e.target.value) })
              }
              className="w-full rounded-lg border border-[#E2DED4] bg-white px-2.5 py-1.5 font-bold text-[#242521]"
            >
              <option value={0.08}>8% (High Growth)</option>
              <option value={0.1}>10% (HIREME Standard)</option>
              <option value={0.12}>12% (Standard + Insurance)</option>
              <option value={0.15}>15% (Peak Season)</option>
            </select>
          </div>

          <div className="flex items-center gap-2 pt-4">
            {(['Kolkata', 'Bengaluru', 'Pune'] as const).map((city) => (
              <label
                key={city}
                className="inline-flex items-center gap-1.5 font-semibold text-[#242521] cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={config.activeCities[city]}
                  onChange={(e) =>
                    updateConfig({
                      activeCities: {
                        ...config.activeCities,
                        [city]: e.target.checked,
                      },
                    })
                  }
                  className="rounded accent-[#38765A]"
                />
                <span>{city}</span>
              </label>
            ))}
          </div>

          <div className="flex items-center gap-2 pt-4">
            <label className="inline-flex items-center gap-1.5 font-semibold text-[#242521] cursor-pointer">
              <input
                type="checkbox"
                checked={config.zeroWorkerApplicationFee}
                onChange={(e) =>
                  updateConfig({
                    zeroWorkerApplicationFee: e.target.checked,
                  })
                }
                className="rounded accent-[#38765A]"
              />
              <span>Zero Worker Bidding Fee</span>
            </label>
          </div>

          <div className="flex items-center gap-2 pt-4">
            <label className="inline-flex items-center gap-1.5 font-semibold text-[#242521] cursor-pointer">
              <input
                type="checkbox"
                checked={config.escrowAutoProtect}
                onChange={(e) =>
                  updateConfig({ escrowAutoProtect: e.target.checked })
                }
                className="rounded accent-[#38765A]"
              />
              <span>Auto Escrow Lock</span>
            </label>
          </div>
        </div>
      </Card>

      {/* Main Tabs: User Directory vs Services Moderation vs Ledger Audit */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <Tabs<AdminViewTab>
            activeTab={activeTab}
            onChange={setActiveTab}
            tabs={[
              { id: 'USERS', label: 'User Directory', count: users.length },
              {
                id: 'SERVICES_MODERATION',
                label: 'Services Approval Queue',
                count: pendingServices.length,
              },
              { id: 'LEDGER_AUDIT', label: 'Financial Ledger', count: ledger.length },
            ]}
          />

          {activeTab === 'USERS' && (
            <select
              value={userRoleFilter}
              onChange={(e) => setUserRoleFilter(e.target.value)}
              className="rounded-xl border border-[#E2DED4] bg-white px-3 py-1.5 text-xs font-semibold text-[#242521]"
            >
              <option value="ALL">All Roles</option>
              <option value="WORKER">Workers Only</option>
              <option value="CUSTOMER">Customers Only</option>
              <option value="BUSINESS">Business Accounts</option>
              <option value="ADMIN">Admins</option>
            </select>
          )}
        </div>

        {/* TAB 1: USER DIRECTORY */}
        {activeTab === 'USERS' && (
          <Card padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E2DED4] bg-[#FAF9F6] text-[#5A5C56] uppercase tracking-wider font-bold text-[10px]">
                    <th className="py-3 px-4">User Identity</th>
                    <th className="py-3 px-4">Role &amp; City</th>
                    <th className="py-3 px-4">Verification</th>
                    <th className="py-3 px-4">Joined</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Moderation Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2DED4] bg-white">
                  {filteredUsers.map((u) => {
                    const profile = u.workerProfile;
                    return (
                      <tr key={u.id} className="hover:bg-[#FAF9F6] transition-colors">
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-2.5">
                            <Avatar
                              src={u.avatarUrl}
                              name={u.name}
                              size="xs"
                              isOnline={profile?.availability.isOnline}
                            />
                            <div>
                              <p className="font-bold text-[#242521]">{u.name}</p>
                              <p className="text-[11px] text-[#5A5C56]">{u.email}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <span className="font-semibold text-[#242521]">
                            {u.role}
                          </span>
                          <span className="text-[#5A5C56]"> · {u.city}</span>
                        </td>
                        <td className="py-3 px-4">
                          {profile ? (
                            <Badge
                              variant={
                                profile.verificationTier === 'CREDENTIALS_CHECKED'
                                  ? 'info'
                                  : 'brand'
                              }
                            >
                              {profile.verificationTier.replace('_', ' ')}
                            </Badge>
                          ) : (
                            <span className="text-[#9CA3AF]">N/A</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-[#5A5C56]">
                          {formatShortDate(u.createdAt)}
                        </td>
                        <td className="py-3 px-4">
                          <Badge variant={u.suspended ? 'error' : 'success'}>
                            {u.suspended ? 'Suspended' : 'Active'}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-right">
                          <button
                            type="button"
                            onClick={() => toggleUserSuspended(u.id)}
                            className={[
                              'font-bold text-xs hover:underline',
                              u.suspended ? 'text-[#10B981]' : 'text-[#EF4444]',
                            ].join(' ')}
                          >
                            {u.suspended ? 'Reinstate User' : 'Suspend Access'}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {/* TAB 2: SERVICES MODERATION QUEUE */}
        {activeTab === 'SERVICES_MODERATION' && (
          <div className="space-y-4">
            {pendingServices.length === 0 ? (
              <Card surface="sand" className="text-center py-12 text-xs text-[#5A5C56]">
                <CheckCircle2 className="h-8 w-8 text-[#10B981] mx-auto mb-2" />
                <p className="text-sm font-bold text-[#242521]">
                  All service packages are moderated.
                </p>
                <p>No listings currently pending review.</p>
              </Card>
            ) : (
              pendingServices.map((svc) => (
                <Card key={svc.id} className="space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <Badge variant="brand">{svc.categoryName}</Badge>
                        <Badge variant="warning">Pending Review</Badge>
                        <span className="text-xs text-[#5A5C56]">
                          Worker: <strong>{svc.workerName}</strong>
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-[#242521] mt-1">
                        {svc.title}
                      </h3>
                      <p className="text-xs text-[#5A5C56] mt-0.5">
                        {svc.description}
                      </p>
                    </div>

                    <div className="text-left sm:text-right shrink-0">
                      <p className="text-lg font-extrabold text-[#242521]">
                        {formatINR(svc.priceInr)}
                      </p>
                      <p className="text-xs text-[#5A5C56]">
                        {svc.pricingModel.replace('_', ' ')}
                      </p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-[#E2DED4] flex items-center justify-end gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => moderateService(svc.id, 'FLAGGED')}
                    >
                      Flag for Revision
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => moderateService(svc.id, 'APPROVED')}
                    >
                      Approve &amp; Publish Live
                    </Button>
                  </div>
                </Card>
              ))
            )}
          </div>
        )}

        {/* TAB 3: LEDGER AUDIT */}
        {activeTab === 'LEDGER_AUDIT' && (
          <Card padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E2DED4] bg-[#FAF9F6] text-[#5A5C56] uppercase tracking-wider font-bold text-[10px]">
                    <th className="py-3 px-4">Invoice #</th>
                    <th className="py-3 px-4">Transaction Scope</th>
                    <th className="py-3 px-4">Client</th>
                    <th className="py-3 px-4">Worker</th>
                    <th className="py-3 px-4">Gross (GMV)</th>
                    <th className="py-3 px-4">Fee (10%)</th>
                    <th className="py-3 px-4">Worker Net</th>
                    <th className="py-3 px-4">Escrow State</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2DED4] bg-white">
                  {ledger.map((entry) => (
                    <tr key={entry.id} className="hover:bg-[#FAF9F6] transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-[#242521]">
                        {entry.invoiceNumber}
                      </td>
                      <td className="py-3 px-4 font-semibold text-[#242521]">
                        {entry.bookingTitle}
                      </td>
                      <td className="py-3 px-4 text-[#5A5C56]">
                        {entry.customerName}
                      </td>
                      <td className="py-3 px-4 text-[#5A5C56]">
                        {entry.workerName}
                      </td>
                      <td className="py-3 px-4 font-bold text-[#242521]">
                        {formatINR(entry.grossAmountInr)}
                      </td>
                      <td className="py-3 px-4 text-[#EF4444]">
                        {formatINR(entry.platformFeeInr)}
                      </td>
                      <td className="py-3 px-4 font-bold text-[#38765A]">
                        {formatINR(entry.workerNetInr)}
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant={getEscrowBadgeVariant(entry.status)}>
                          {entry.status.replace(/_/g, ' ')}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
};
