import React from 'react';
import {
  Briefcase,
  Building2,
  RotateCcw,
  ShieldAlert,
  UserCheck,
  Users,
  Wrench,
} from 'lucide-react';
import { AccountMode, PersonaId } from '../../types';
import { useAuth } from '../../context/AuthContext';
import { useMarketplace } from '../../context/MarketplaceContext';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';

interface PersonaSwitcherBarProps {
  onNavigate: (path: string) => void;
}

const PERSONA_OPTIONS: Array<{
  id: PersonaId;
  label: string;
  shortRole: string;
  defaultPath: string;
  icon: React.ReactNode;
}> = [
  {
    id: 'guest',
    label: 'Guest',
    shortRole: 'Public',
    defaultPath: '/',
    icon: <Users className="h-3.5 w-3.5" />,
  },
  {
    id: 'worker-priya',
    label: 'Priya Sharma',
    shortRole: 'Worker',
    defaultPath: '/worker/dashboard',
    icon: <Wrench className="h-3.5 w-3.5" />,
  },
  {
    id: 'customer-rahul',
    label: 'Rahul Sen',
    shortRole: 'Customer',
    defaultPath: '/customer/dashboard',
    icon: <UserCheck className="h-3.5 w-3.5" />,
  },
  {
    id: 'business-techcorp',
    label: 'TechCorp India',
    shortRole: 'Business',
    defaultPath: '/business',
    icon: <Building2 className="h-3.5 w-3.5" />,
  },
  {
    id: 'admin-super',
    label: 'Admin Ops',
    shortRole: 'Admin',
    defaultPath: '/admin',
    icon: <ShieldAlert className="h-3.5 w-3.5" />,
  },
];

export const PersonaSwitcherBar: React.FC<PersonaSwitcherBarProps> = ({
  onNavigate,
}) => {
  const {
    activePersona,
    switchPersona,
    isAuthModalOpen,
    closeAuthModal,
    preferredMode,
    setPreferredMode,
  } = useAuth();
  const { resetDemoData } = useMarketplace();

  const handleSelectPersona = (persona: PersonaId, defaultPath: string) => {
    switchPersona(persona);
    onNavigate(defaultPath);
  };

  const handleOnboardingRole = (mode: AccountMode) => {
    setPreferredMode(mode);
    closeAuthModal();
    if (mode === 'EARN') {
      switchPersona('worker-priya');
      onNavigate('/onboarding/worker');
    } else if (mode === 'HIRE') {
      switchPersona('customer-rahul');
      onNavigate('/customer/dashboard');
    } else {
      switchPersona('worker-priya');
      onNavigate('/worker/dashboard');
    }
  };

  return (
    <>
      <div className="bg-[#244E3B] text-white border-b border-white/10">
        <div className="mx-auto max-w-7xl px-3 sm:px-6 py-2 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-2">
          <div className="flex items-center gap-2 text-[11px] sm:text-xs text-[#EBF3EF]">
            <span className="inline-flex items-center rounded-full bg-white/15 px-2 py-0.5 font-semibold text-white shrink-0">
              PROTOTYPE
            </span>
            <span className="truncate">
              HIREME Interactive Prototype Mode — All transactions, bookings, and
              KYC verifications are simulated.
            </span>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 lg:pb-0">
            <span className="text-[11px] font-medium text-[#EBF3EF]/80 mr-1 whitespace-nowrap">
              Switch Persona:
            </span>
            {PERSONA_OPTIONS.map((p) => {
              const isActive = activePersona === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectPersona(p.id, p.defaultPath)}
                  className={[
                    'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all whitespace-nowrap',
                    isActive
                      ? 'bg-white text-[#244E3B] shadow-sm'
                      : 'bg-white/10 text-white hover:bg-white/20',
                  ].join(' ')}
                >
                  {p.icon}
                  <span>{p.label}</span>
                  <span
                    className={`hidden sm:inline text-[10px] ${
                      isActive ? 'text-[#38765A]' : 'text-white/70'
                    }`}
                  >
                    ({p.shortRole})
                  </span>
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                resetDemoData();
                switchPersona('guest');
                onNavigate('/');
              }}
              title="Reset simulated localStorage state"
              className="ml-1 inline-flex items-center gap-1 rounded-full border border-white/25 px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-white/15 whitespace-nowrap"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      <Modal
        isOpen={isAuthModalOpen}
        onClose={closeAuthModal}
        title="Join HIREME or Switch Workspace"
        subtitle="Choose how you want to use India's unified three-engine workforce marketplace."
        maxWidth="md"
      >
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => handleOnboardingRole('EARN')}
              className={[
                'rounded-xl border p-4 text-left transition-all hover:border-[#38765A]',
                preferredMode === 'EARN'
                  ? 'border-[#38765A] bg-[#EBF3EF]'
                  : 'border-[#E2DED4] bg-white',
              ].join(' ')}
            >
              <Wrench className="h-5 w-5 text-[#38765A] mb-2" />
              <p className="font-bold text-sm text-[#242521]">Earn</p>
              <p className="mt-1 text-xs text-[#5A5C56]">
                Publish services, bid on tasks, manage your calendar.
              </p>
            </button>

            <button
              type="button"
              onClick={() => handleOnboardingRole('HIRE')}
              className={[
                'rounded-xl border p-4 text-left transition-all hover:border-[#38765A]',
                preferredMode === 'HIRE'
                  ? 'border-[#38765A] bg-[#EBF3EF]'
                  : 'border-[#E2DED4] bg-white',
              ].join(' ')}
            >
              <Briefcase className="h-5 w-5 text-[#38765A] mb-2" />
              <p className="font-bold text-sm text-[#242521]">Hire</p>
              <p className="mt-1 text-xs text-[#5A5C56]">
                Book verified talent or post a task with escrow protection.
              </p>
            </button>

            <button
              type="button"
              onClick={() => handleOnboardingRole('BOTH')}
              className={[
                'rounded-xl border p-4 text-left transition-all hover:border-[#38765A]',
                preferredMode === 'BOTH'
                  ? 'border-[#38765A] bg-[#EBF3EF]'
                  : 'border-[#E2DED4] bg-white',
              ].join(' ')}
            >
              <Users className="h-5 w-5 text-[#38765A] mb-2" />
              <p className="font-bold text-sm text-[#242521]">Both</p>
              <p className="mt-1 text-xs text-[#5A5C56]">
                Unified identity to earn with skills and hire help anytime.
              </p>
            </button>
          </div>

          <div className="rounded-xl bg-[#FAF9F6] border border-[#E2DED4] p-3 text-xs text-[#5A5C56]">
            Or jump straight into a pre-seeded persona from the top Prototype
            bar (`Priya Sharma`, `Rahul Sen`, `TechCorp India`, or `Admin Ops`).
          </div>

          <div className="flex justify-end">
            <Button variant="secondary" onClick={closeAuthModal}>
              Close
            </Button>
          </div>
        </div>
      </Modal>
    </>
  );
};
