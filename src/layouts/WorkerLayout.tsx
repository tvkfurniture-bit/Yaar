import React from 'react';
import {
  Briefcase,
  Calendar,
  CalendarCheck,
  ExternalLink,
  IndianRupee,
  LayoutDashboard,
  Package,
  ShieldCheck,
  UserCog,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useMarketplace } from '../context/MarketplaceContext';
import { PersonaSwitcherBar } from '../components/navigation/PersonaSwitcherBar';
import { Navbar } from '../components/navigation/Navbar';
import { MobileBottomNav } from '../components/navigation/MobileBottomNav';
import { ToastViewport } from '../components/common/Toast';
import { Badge } from '../components/common/Badge';

interface WorkerLayoutProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  children: React.ReactNode;
}

const WORKER_LINKS = [
  {
    label: 'Worker Dashboard',
    path: '/worker/dashboard',
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  {
    label: 'My Profile & Portfolio',
    path: '/worker/profile',
    icon: <UserCog className="h-4 w-4" />,
  },
  {
    label: 'My Services',
    path: '/worker/services',
    icon: <Package className="h-4 w-4" />,
  },
  {
    label: 'Available Tasks & Bids',
    path: '/worker/tasks',
    icon: <Briefcase className="h-4 w-4" />,
  },
  {
    label: 'My Bookings',
    path: '/worker/bookings',
    icon: <CalendarCheck className="h-4 w-4" />,
  },
  {
    label: 'Availability Calendar',
    path: '/worker/calendar',
    icon: <Calendar className="h-4 w-4" />,
  },
  {
    label: 'Earnings & Ledger',
    path: '/worker/earnings',
    icon: <IndianRupee className="h-4 w-4" />,
  },
];

export const WorkerLayout: React.FC<WorkerLayoutProps> = ({
  currentPath,
  onNavigate,
  children,
}) => {
  const { currentUser } = useAuth();
  const { users, toggleWorkerOnline } = useMarketplace();

  const activeWorker =
    currentUser?.workerProfile
      ? currentUser
      : users.find((u) => u.id === 'user-priya') ?? users[0];

  const isOnline = activeWorker?.workerProfile?.availability.isOnline ?? false;
  const workerSlug = activeWorker?.workerProfile?.slug ?? 'priya-sharma-kolkata';

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#242521]">
      <PersonaSwitcherBar onNavigate={onNavigate} />
      <Navbar currentPath={currentPath} onNavigate={onNavigate} />

      <div className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 py-6 flex flex-col lg:flex-row gap-6 pb-24 md:pb-10">
        {/* Desktop Sidebar */}
        <aside className="lg:w-64 shrink-0 space-y-4">
          <div className="rounded-2xl border border-[#E2DED4] bg-white p-4 shadow-soft space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-[#5A5C56]">
                Live Status
              </span>
              <Badge variant={isOnline ? 'success' : 'neutral'} dot>
                {isOnline ? 'Online' : 'Paused'}
              </Badge>
            </div>
            <button
              type="button"
              onClick={() => activeWorker && toggleWorkerOnline(activeWorker.id)}
              className={[
                'w-full rounded-xl px-3 py-2 text-xs font-bold transition-colors',
                isOnline
                  ? 'bg-[#EBF3EF] text-[#244E3B] hover:bg-[#d8ebe1]'
                  : 'bg-[#F0EDE5] text-[#242521] hover:bg-[#E2DED4]',
              ].join(' ')}
            >
              {isOnline ? 'Pause Discoverability' : 'Go Online Now'}
            </button>
            <button
              type="button"
              onClick={() => onNavigate(`/p/${workerSlug}`)}
              className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#E2DED4] px-3 py-2 text-xs font-semibold text-[#38765A] hover:bg-[#FAF9F6]"
            >
              <span>View Public Profile</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </button>
          </div>

          <nav
            aria-label="Worker portal navigation"
            className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0"
          >
            {WORKER_LINKS.map((link) => {
              const active = currentPath === link.path;
              return (
                <button
                  key={link.path}
                  type="button"
                  onClick={() => onNavigate(link.path)}
                  className={[
                    'flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors whitespace-nowrap',
                    active
                      ? 'bg-[#38765A] text-white shadow-sm'
                      : 'bg-white lg:bg-transparent border lg:border-0 border-[#E2DED4] text-[#5A5C56] hover:bg-[#F0EDE5] hover:text-[#242521]',
                  ].join(' ')}
                >
                  {link.icon}
                  <span>{link.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="hidden lg:block rounded-2xl border border-[#38765A]/20 bg-[#EBF3EF] p-4 text-xs text-[#244E3B] space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold">
              <ShieldCheck className="h-4 w-4 text-[#38765A]" />
              Worker Protection Charter
            </div>
            <p className="text-[11px] leading-relaxed">
              ₹0 application fees on all tasks. 10% flat commission only on
              completed escrow payouts.
            </p>
          </div>
        </aside>

        <main className="flex-1 min-w-0">{children}</main>
      </div>

      <MobileBottomNav currentPath={currentPath} onNavigate={onNavigate} />
      <ToastViewport />
    </div>
  );
};
