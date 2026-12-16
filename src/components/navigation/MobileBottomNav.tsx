import React from 'react';
import {
  Briefcase,
  CalendarCheck,
  Compass,
  Home,
  IndianRupee,
  LayoutDashboard,
  PlusCircle,
  Scale,
  ShieldCheck,
  Tags,
  Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface MobileBottomNavProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

interface NavTab {
  label: string;
  path: string;
  icon: React.ReactNode;
}

export const MobileBottomNav: React.FC<MobileBottomNavProps> = ({
  currentPath,
  onNavigate,
}) => {
  const { currentUser } = useAuth();

  const items: NavTab[] = (() => {
    if (currentUser?.role === 'WORKER') {
      return [
        {
          label: 'Command',
          path: '/worker/dashboard',
          icon: <LayoutDashboard className="h-5 w-5" />,
        },
        {
          label: 'Tasks',
          path: '/worker/tasks',
          icon: <Briefcase className="h-5 w-5" />,
        },
        {
          label: 'Bookings',
          path: '/worker/bookings',
          icon: <CalendarCheck className="h-5 w-5" />,
        },
        {
          label: 'Earnings',
          path: '/worker/earnings',
          icon: <IndianRupee className="h-5 w-5" />,
        },
      ];
    }

    if (
      currentUser?.role === 'CUSTOMER' ||
      currentUser?.role === 'BUSINESS'
    ) {
      return [
        {
          label: 'Portal',
          path: '/customer/dashboard',
          icon: <LayoutDashboard className="h-5 w-5" />,
        },
        {
          label: 'Talent',
          path: '/workers',
          icon: <Users className="h-5 w-5" />,
        },
        {
          label: 'Post Task',
          path: '/customer/post-task',
          icon: <PlusCircle className="h-5 w-5" />,
        },
        {
          label: 'Bookings',
          path: '/customer/bookings',
          icon: <CalendarCheck className="h-5 w-5" />,
        },
      ];
    }

    if (currentUser?.role === 'ADMIN') {
      return [
        {
          label: 'KPIs',
          path: '/admin',
          icon: <LayoutDashboard className="h-5 w-5" />,
        },
        {
          label: 'Taxonomy',
          path: '/admin/taxonomy',
          icon: <Tags className="h-5 w-5" />,
        },
        {
          label: 'KYC',
          path: '/admin/verification',
          icon: <ShieldCheck className="h-5 w-5" />,
        },
        {
          label: 'Disputes',
          path: '/admin/disputes',
          icon: <Scale className="h-5 w-5" />,
        },
      ];
    }

    return [
      { label: 'Home', path: '/', icon: <Home className="h-5 w-5" /> },
      {
        label: 'Services',
        path: '/services',
        icon: <Compass className="h-5 w-5" />,
      },
      {
        label: 'Workers',
        path: '/workers',
        icon: <Users className="h-5 w-5" />,
      },
      {
        label: 'Tasks',
        path: '/tasks',
        icon: <Briefcase className="h-5 w-5" />,
      },
    ];
  })();

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-t border-[#E2DED4] px-2 py-1.5"
    >
      <div className="grid grid-cols-4 gap-1">
        {items.map((item) => {
          const active = currentPath === item.path;
          return (
            <button
              key={item.path}
              type="button"
              onClick={() => onNavigate(item.path)}
              className={[
                'flex flex-col items-center justify-center rounded-xl py-1.5 text-[11px] font-semibold transition-colors',
                active
                  ? 'bg-[#EBF3EF] text-[#38765A]'
                  : 'text-[#5A5C56] hover:text-[#242521]',
              ].join(' ')}
            >
              {item.icon}
              <span className="mt-0.5 truncate max-w-full">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
