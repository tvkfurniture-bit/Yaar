import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  FileCheck,
  Lock,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { KYCRecord, KYCStatus } from '../../types';
import { useMarketplace } from '../../context/MarketplaceContext';
import { formatShortDate } from '../../utils/date';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { Card } from '../../components/common/Card';
import { Tabs } from '../../components/common/Tabs';

interface AdminVerificationQueuePageProps {
  onNavigate: (path: string) => void;
}

type KYCFilterTab = 'ALL' | 'PENDING' | 'APPROVED' | 'REJECTED';

export const AdminVerificationQueuePage: React.FC<
  AdminVerificationQueuePageProps
> = ({ onNavigate }) => {
  const { kycQueue, users, reviewKYC } = useMarketplace();

  const [activeTab, setActiveTab] = useState<KYCFilterTab>('ALL');

  const pendingCount = useMemo(
    () => kycQueue.filter((k) => k.status === 'PENDING').length,
    [kycQueue]
  );
  const approvedCount = useMemo(
    () => kycQueue.filter((k) => k.status === 'APPROVED').length,
    [kycQueue]
  );
  const rejectedCount = useMemo(
    () => kycQueue.filter((k) => k.status === 'REJECTED').length,
    [kycQueue]
  );

  const filteredQueue = useMemo(() => {
    return kycQueue.filter((k) => {
      if (activeTab === 'ALL') return true;
      return k.status === activeTab;
    });
  }, [kycQueue, activeTab]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#242521]">
              Trust, Safety &amp; KYC Verification Queue
            </h1>
            <Badge variant="info">Module 08 Governance</Badge>
          </div>
          <p className="text-xs sm:text-sm text-[#5A5C56] mt-0.5">
            Privacy-compliant document inspection desk. Approving KYC upgrades worker credibility to Credentials Checked.
          </p>
        </div>

        <Tabs<KYCFilterTab>
          activeTab={activeTab}
          onChange={setActiveTab}
          tabs={[
            { id: 'ALL', label: 'All Records', count: kycQueue.length },
            { id: 'PENDING', label: 'Pending Review', count: pendingCount },
            { id: 'APPROVED', label: 'Approved', count: approvedCount },
            { id: 'REJECTED', label: 'Rejected', count: rejectedCount },
          ]}
        />
      </div>

      {/* Privacy Notice Banner */}
      <Card surface="tint" className="flex items-start gap-3 text-xs text-[#244E3B]">
        <ShieldCheck className="h-5 w-5 text-[#38765A] shrink-0 mt-0.5" />
        <div className="space-y-0.5">
          <p className="font-bold">
            Zero-Exposure Document Privacy Guard:
          </p>
          <p className="leading-relaxed">
            Personal identity documents (Aadhaar, Student IDs, PAN cards) are displayed in masked form (e.g. XXXX-XXXX-4912)
            to ensure compliance with Indian data protection principles. Verification status syncs directly with the worker&apos;s public profile badge.
          </p>
        </div>
      </Card>

      {/* Verification Queue Records */}
      {filteredQueue.length === 0 ? (
        <Card surface="sand" className="text-center py-12 text-xs text-[#5A5C56]">
          <UserCheck className="h-8 w-8 text-[#5A5C56] mx-auto mb-2" />
          <p className="text-sm font-bold text-[#242521]">
            No verification records in this view.
          </p>
          <p>Newly onboarded workers will automatically appear in this review queue.</p>
        </Card>
      ) : (
        <div className="space-y-3">
          {filteredQueue.map((record) => {
            const user = users.find((u) => u.id === record.userId);
            const isPending = record.status === 'PENDING';

            return (
              <Card key={record.id} className="space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-bold text-[#242521]">
                        {record.userName}
                      </span>
                      <Badge
                        variant={
                          record.status === 'APPROVED'
                            ? 'success'
                            : record.status === 'PENDING'
                              ? 'warning'
                              : 'error'
                        }
                      >
                        {record.status}
                      </Badge>
                      <span className="text-xs text-[#5A5C56]">
                        Submitted: {formatShortDate(record.submittedAt)}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#5A5C56]">
                      <span>Document Type: <strong>{record.documentType}</strong></span>
                      <span className="font-mono bg-[#FAF9F6] border border-[#E2DED4] px-1.5 py-0.5 rounded">
                        {record.maskedNumber}
                      </span>
                      {user && <span>City: {user.city}</span>}
                    </div>

                    {record.notes && (
                      <p className="text-xs text-[#5A5C56] italic pt-1">
                        Inspector Notes: {record.notes}
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-2 shrink-0">
                    {user?.workerProfile && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() =>
                          onNavigate(`/p/${user.workerProfile?.slug}`)
                        }
                      >
                        View Public Profile
                      </Button>
                    )}

                    {isPending && (
                      <>
                        <Button
                          variant="danger"
                          size="sm"
                          leftIcon={<XCircle className="h-3.5 w-3.5" />}
                          onClick={() => reviewKYC(record.id, 'REJECTED')}
                        >
                          Reject
                        </Button>
                        <Button
                          size="sm"
                          leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                          onClick={() => reviewKYC(record.id, 'APPROVED')}
                        >
                          Approve KYC
                        </Button>
                      </>
                    )}
                  </div>
                </div>

                {record.status === 'APPROVED' && (
                  <div className="rounded-lg bg-emerald-50 border border-emerald-200 p-2.5 text-[11px] text-emerald-800 flex items-center justify-between">
                    <span className="flex items-center gap-1.5 font-semibold">
                      <ShieldCheck className="h-3.5 w-3.5 text-[#10B981]" />
                      Worker upgraded to Credentials Checked badge in directory.
                    </span>
                    {record.reviewedAt && (
                      <span>Approved on {formatShortDate(record.reviewedAt)}</span>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
