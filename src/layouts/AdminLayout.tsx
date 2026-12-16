import React from 'react';
import {
  LayoutDashboard,
  Scale,
  ShieldAlert,
  ShieldCheck,
  Tags,
} from 'lucide-react';
import { useMarketplace } from '../context/MarketplaceContext';
import { PersonaSwitcherBar } from '../components/navigation/PersonaSwitcherBar';
import { Navbar } from '../components/navigation/Navbar';
import { MobileBottomNav } from '../components/navigation/MobileBottomNav';
import { ToastViewport } from '../components/common/Toast';

interface AdminLayoutProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  currentPath,
  onNavigate,
  children,
}) => {
  const { kycQueue, disputes, config } = useMarketplace();

  const pendingKycCount = kycQueue.filter((k) => k.status === 'PENDING').length;
  const openDisputesCount = disputes.filter((d) => d.status === 'OPEN').length;
  const activeCityCount = Object.values(config.activeCities).filter(Boolean).length;

  const links = [
    {
      label: 'Overview & Ops Ledger',
      path: '/admin',
      icon: <LayoutDashboard className="h-4 w-4" />,
      badge: 0,
    },
    {
      label: 'Category Taxonomy',
      path: '/admin/taxonomy',
      icon: <Tags className="h-4 w-4" />,
      badge: 0,
    },
    {
      label: 'Trust & KYC Queue',
      path: '/admin/verification',
      icon: <ShieldCheck className="h-4 w-4" />,
      badge: pendingKycCount,
    },
    {
      label: 'Dispute Resolution Desk',
      path: '/admin/disputes',
      icon: <Scale className="h-4 w-4" />,
      badge: openDisputesCount,
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#242521]">
      <PersonaSwitcherBar onNavigate={onNavigate} />
      <Navbar currentPath={currentPath} onNavigate={onNavigate} />

      <div className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 py-6 flex flex-col lg:flex-row gap-6 pb-24 md:pb-10">
        <aside className="lg:w-64 shrink-0 space-y-4">
          <div className="rounded-2xl border border-[#E2DED4] bg-[#244E3B] text-white p-4 shadow-soft space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#EBF3EF]">
              <ShieldAlert className="h-4 w-4" />
              Governance Mode
            </div>
            <p className="text-sm font-bold">HIREME Superuser Ops</p>
            <div className="flex items-center justify-between text-[11px] text-[#EBF3EF]/90 pt-1 border-t border-white/15">
              <span>Commission: {Math.round(config.commissionRate * 100)}%</span>
              <span>{activeCityCount} Cities Live</span>
            </div>
          </div>

          <nav
            aria-label="Admin portal navigation"
            className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0"
          >
            {links.map((link) => {
              const active = currentPath === link.path;
              return (
                <button
                  key={link.path}
                  type="button"
                  onClick={() => onNavigate(link.path)}
                  className={[
                    'flex items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap',
                    active
                      ? 'bg-[#38765A] text-white shadow-sm'
                      : 'bg-white lg:bg-transparent border lg:border-0 border-[#E2DED4] text-[#5A5C56] hover:bg-[#F0EDE5] hover:text-[#242521]',
                  ].join(' ')}
                >
                  <span className="flex items-center gap-2.5">
                    {link.icon}
                    <span>{link.label}</span>
                  </span>
                  {link.badge > 0 && (
                    <span
                      className={[
                        'rounded-full px-2 py-0.5 text-[11px] font-bold',
                        active
                          ? 'bg-white text-[#244E3B]'
                          : 'bg-amber-100 text-amber-800',
                      ].join(' ')}
                    >
                      {link.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        <main className="flex-1 min-w-0">{children}</main>
      </div>

      <MobileBottomNav currentPath={currentPath} onNavigate={onNavigate} />
      <ToastViewport />
    </div>
  );
};
