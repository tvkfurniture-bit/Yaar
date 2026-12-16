import React from 'react';
import {
  Briefcase,
  Building2,
  CalendarCheck,
  LayoutDashboard,
  PlusCircle,
  ShieldCheck,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { PersonaSwitcherBar } from '../components/navigation/PersonaSwitcherBar';
import { Navbar } from '../components/navigation/Navbar';
import { MobileBottomNav } from '../components/navigation/MobileBottomNav';
import { ToastViewport } from '../components/common/Toast';
import { Button } from '../components/common/Button';

interface CustomerLayoutProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  children: React.ReactNode;
}

const CUSTOMER_LINKS = [
  {
    label: 'Customer Dashboard',
    path: '/customer/dashboard',
    icon: <LayoutDashboard className="h-4 w-4" />,
  },
  {
    label: 'Post a Task Wizard',
    path: '/customer/post-task',
    icon: <PlusCircle className="h-4 w-4" />,
  },
  {
    label: 'My Tasks & Quotes',
    path: '/customer/tasks',
    icon: <Briefcase className="h-4 w-4" />,
  },
  {
    label: 'Bookings & Invoices',
    path: '/customer/bookings',
    icon: <CalendarCheck className="h-4 w-4" />,
  },
  {
    label: 'Discover Workers',
    path: '/workers',
    icon: <Users className="h-4 w-4" />,
  },
  {
    label: 'B2B Workforce Portal',
    path: '/business',
    icon: <Building2 className="h-4 w-4" />,
  },
];

export const CustomerLayout: React.FC<CustomerLayoutProps> = ({
  currentPath,
  onNavigate,
  children,
}) => {
  const { currentUser } = useAuth();

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#242521]">
      <PersonaSwitcherBar onNavigate={onNavigate} />
      <Navbar currentPath={currentPath} onNavigate={onNavigate} />

      <div className="flex-1 mx-auto w-full max-w-7xl px-4 sm:px-6 py-6 flex flex-col lg:flex-row gap-6 pb-24 md:pb-10">
        <aside className="lg:w-64 shrink-0 space-y-4">
          <div className="rounded-2xl border border-[#E2DED4] bg-white p-4 shadow-soft space-y-3">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#5A5C56]">
                Hiring Account
              </p>
              <p className="text-sm font-bold text-[#242521] mt-0.5 truncate">
                {currentUser?.companyName || currentUser?.name || 'Customer'}
              </p>
              <p className="text-xs text-[#5A5C56]">{currentUser?.city}</p>
            </div>
            <Button
              fullWidth
              size="sm"
              leftIcon={<PlusCircle className="h-4 w-4" />}
              onClick={() => onNavigate('/customer/post-task')}
            >
              Post a New Task
            </Button>
          </div>

          <nav
            aria-label="Customer portal navigation"
            className="flex lg:flex-col gap-1.5 overflow-x-auto pb-1 lg:pb-0"
          >
            {CUSTOMER_LINKS.map((link) => {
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
              Escrow Milestone Safety
            </div>
            <p className="text-[11px] leading-relaxed">
              Your escrow deposit is released to the professional only after you
              inspect and approve deliverables.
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
