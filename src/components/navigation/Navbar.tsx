import React, { useState } from 'react';
import { Bell, Briefcase, Menu, ShieldCheck, Sparkles, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNotifications } from '../../context/NotificationContext';
import { Avatar } from '../common/Avatar';
import { Button } from '../common/Button';

interface NavbarProps {
  currentPath: string;
  onNavigate: (path: string) => void;
}

const PUBLIC_NAV_ITEMS = [
  { label: 'Explore Services', path: '/services' },
  { label: 'Find Professionals', path: '/workers' },
  { label: 'Browse Tasks', path: '/tasks' },
  { label: 'How It Works', path: '/how-it-works' },
  { label: 'Business Solutions', path: '/business' },
];

export const Navbar: React.FC<NavbarProps> = ({ currentPath, onNavigate }) => {
  const { currentUser, openAuthModal } = useAuth();
  const { history, unreadCount, markAllRead } = useNotifications();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const portalTarget = (() => {
    if (!currentUser) return null;
    if (currentUser.role === 'WORKER') {
      return { label: 'Worker Portal', path: '/worker/dashboard' };
    }
    if (currentUser.role === 'ADMIN') {
      return { label: 'Admin Desk', path: '/admin' };
    }
    if (currentUser.role === 'BUSINESS') {
      return { label: 'B2B Console', path: '/business' };
    }
    return { label: 'Customer Portal', path: '/customer/dashboard' };
  })();

  const handleLinkClick = (path: string) => {
    setMobileMenuOpen(false);
    setNotifOpen(false);
    onNavigate(path);
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAF9F6]/95 backdrop-blur-md border-b border-[#E2DED4]">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => handleLinkClick('/')}
            className="flex items-center gap-2.5 text-left group"
          >
            <div className="h-9 w-9 rounded-xl bg-[#38765A] text-white flex items-center justify-center shadow-sm group-hover:bg-[#244E3B] transition-colors">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-lg font-extrabold tracking-tight text-[#242521] leading-none">
                HIREME
              </span>
              <span className="block text-[10px] font-semibold tracking-wide text-[#38765A] uppercase mt-0.5">
                India Workforce
              </span>
            </div>
          </button>

          {/* Desktop Public Links */}
          <nav className="hidden lg:flex items-center gap-1">
            {PUBLIC_NAV_ITEMS.map((item) => {
              const isActive = currentPath === item.path;
              return (
                <button
                  key={item.path}
                  type="button"
                  onClick={() => handleLinkClick(item.path)}
                  className={[
                    'rounded-lg px-3 py-2 text-sm font-semibold transition-colors',
                    isActive
                      ? 'bg-[#EBF3EF] text-[#244E3B]'
                      : 'text-[#5A5C56] hover:bg-[#F0EDE5] hover:text-[#242521]',
                  ].join(' ')}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2.5">
          {/* Notification Bell */}
          <div className="relative">
            <button
              type="button"
              onClick={() => {
                setNotifOpen((prev) => !prev);
                if (!notifOpen) markAllRead();
              }}
              aria-label="Notifications"
              className="relative rounded-xl border border-[#E2DED4] bg-white p-2 text-[#5A5C56] hover:text-[#242521] hover:bg-[#F0EDE5] transition-colors"
            >
              <Bell className="h-4 w-4" />
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 h-4 min-w-[16px] rounded-full bg-[#38765A] px-1 text-[10px] font-bold text-white flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
            </button>

            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-[#E2DED4] bg-white shadow-xl p-3 z-50">
                <div className="flex items-center justify-between pb-2 border-b border-[#E2DED4]">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#5A5C56]">
                    Live Activity Feed
                  </span>
                  <button
                    type="button"
                    onClick={() => setNotifOpen(false)}
                    className="text-xs font-semibold text-[#38765A]"
                  >
                    Close
                  </button>
                </div>
                <div className="mt-2 max-h-64 overflow-y-auto divide-y divide-[#E2DED4]">
                  {history.slice(0, 6).map((item) => (
                    <div key={item.id} className="py-2.5">
                      <p className="text-xs font-semibold text-[#242521]">
                        {item.title}
                      </p>
                      {item.description && (
                        <p className="mt-0.5 text-[11px] text-[#5A5C56]">
                          {item.description}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {!currentUser ? (
            <div className="hidden sm:flex items-center gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleLinkClick('/onboarding/worker')}
              >
                Become a Worker
              </Button>
              <Button size="sm" onClick={openAuthModal}>
                Get Started
              </Button>
            </div>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              {currentUser.role === 'CUSTOMER' ||
              currentUser.role === 'BUSINESS' ? (
                <Button
                  variant="secondary"
                  size="sm"
                  leftIcon={<Briefcase className="h-3.5 w-3.5" />}
                  onClick={() => handleLinkClick('/customer/post-task')}
                >
                  Post Task
                </Button>
              ) : null}

              {portalTarget && (
                <Button
                  size="sm"
                  onClick={() => handleLinkClick(portalTarget.path)}
                >
                  {portalTarget.label}
                </Button>
              )}

              <button
                type="button"
                onClick={() =>
                  currentUser.workerProfile
                    ? handleLinkClick(`/p/${currentUser.workerProfile.slug}`)
                    : handleLinkClick(portalTarget?.path ?? '/')
                }
                title={currentUser.name}
                className="flex items-center gap-2 rounded-full border border-[#E2DED4] bg-white pl-1 pr-2.5 py-1 hover:border-[#38765A]"
              >
                <Avatar
                  src={currentUser.avatarUrl}
                  name={currentUser.name}
                  size="xs"
                  isOnline={currentUser.workerProfile?.availability.isOnline}
                />
                <span className="text-xs font-semibold text-[#242521] max-w-[100px] truncate">
                  {currentUser.name.split(' ')[0]}
                </span>
              </button>
            </div>
          )}

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
            className="lg:hidden rounded-xl border border-[#E2DED4] bg-white p-2 text-[#242521]"
          >
            {mobileMenuOpen ? (
              <X className="h-5 w-5" />
            ) : (
              <Menu className="h-5 w-5" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#E2DED4] bg-white px-4 py-4 space-y-2">
          {PUBLIC_NAV_ITEMS.map((item) => (
            <button
              key={item.path}
              type="button"
              onClick={() => handleLinkClick(item.path)}
              className={[
                'w-full text-left rounded-xl px-3.5 py-2.5 text-sm font-semibold',
                currentPath === item.path
                  ? 'bg-[#EBF3EF] text-[#244E3B]'
                  : 'text-[#242521] hover:bg-[#F0EDE5]',
              ].join(' ')}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-2 border-t border-[#E2DED4] flex flex-col gap-2">
            {!currentUser ? (
              <>
                <Button
                  variant="outline"
                  fullWidth
                  onClick={() => handleLinkClick('/onboarding/worker')}
                >
                  Become a Worker
                </Button>
                <Button
                  fullWidth
                  onClick={() => {
                    setMobileMenuOpen(false);
                    openAuthModal();
                  }}
                >
                  Get Started
                </Button>
              </>
            ) : (
              portalTarget && (
                <Button
                  fullWidth
                  leftIcon={<ShieldCheck className="h-4 w-4" />}
                  onClick={() => handleLinkClick(portalTarget.path)}
                >
                  Open {portalTarget.label}
                </Button>
              )
            )}
          </div>
        </div>
      )}
    </header>
  );
};
