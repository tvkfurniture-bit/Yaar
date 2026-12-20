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
          icon: <LayoutDashboard className="h-4 w-4" />,
        },
        {
          label: 'Tasks',
          path: '/worker/tasks',
          icon: <Briefcase className="h-4 w-4" />,
        },
        {
          label: 'Bookings',
          path: '/worker/bookings',
          icon: <CalendarCheck className="h-4 w-4" />,
        },
        {
          label: 'Earnings',
          path: '/worker/earnings',
          icon: <IndianRupee className="h-4 w-4" />,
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
          icon: <LayoutDashboard className="h-4 w-4" />,
        },
        {
          label: 'Talent',
          path: '/workers',
          icon: <Users className="h-4 w-4" />,
        },
        {
          label: 'Post Task',
          path: '/customer/post-task',
          icon: <PlusCircle className="h-4 w-4" />,
        },
        {
          label: 'Bookings',
          path: '/customer/bookings',
          icon: <CalendarCheck className="h-4 w-4" />,
        },
      ];
    }

    if (currentUser?.role === 'ADMIN') {
      return [
        {
          label: 'KPIs',
          path: '/admin',
          icon: <LayoutDashboard className="h-4 w-4" />,
        },
        {
          label: 'Taxonomy',
          path: '/admin/taxonomy',
          icon: <Tags className="h-4 w-4" />,
        },
        {
          label: 'KYC',
          path: '/admin/verification',
          icon: <ShieldCheck className="h-4 w-4" />,
        },
        {
          label: 'Disputes',
          path: '/admin/disputes',
          icon: <Scale className="h-4 w-4" />,
        },
      ];
    }

    return [
      { label: 'Home', path: '/', icon: <Home className="h-4 w-4" /> },
      {
        label: 'Services',
        path: '/services',
        icon: <Compass className="h-4 w-4" />,
      },
      {
        label: 'People',
        path: '/workers',
        icon: <Users className="h-4 w-4" />,
      },
      {
        label: 'Tasks',
        path: '/tasks',
        icon: <Briefcase className="h-4 w-4" />,
      },
    ];
  })();

  return (
    <nav
      aria-label="Mobile floating navigation dock"
      className="md:hidden fixed bottom-3 inset-x-3 z-40 mx-auto max-w-md"
    >
      <div className="grid grid-cols-4 gap-1 rounded-full bg-[#242521]/95 backdrop-blur-md p-1.5 shadow-2xl border border-white/10">
        {items.map((item) => {
          const active = currentPath === item.path;
          return (
            <button
              key={item.path}
              type="button"
              onClick={() => onNavigate(item.path)}
              className={[
                'flex flex-col items-center justify-center rounded-full py-2 px-1 text-[10px] font-bold transition-all',
                active
                  ? 'bg-[#38765A] text-white shadow-sm'
                  : 'text-white/70 hover:text-white',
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
