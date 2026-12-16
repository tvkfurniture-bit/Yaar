import React from 'react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
} from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { ToastMessage } from '../../types';

const VARIANT_CONFIG: Record<
  ToastMessage['variant'],
  { border: string; iconBg: string; icon: React.ReactNode }
> = {
  success: {
    border: 'border-emerald-200',
    iconBg: 'bg-emerald-50 text-[#10B981]',
    icon: <CheckCircle2 className="h-4 w-4" />,
  },
  info: {
    border: 'border-blue-200',
    iconBg: 'bg-blue-50 text-[#2563EB]',
    icon: <Info className="h-4 w-4" />,
  },
  warning: {
    border: 'border-amber-200',
    iconBg: 'bg-amber-50 text-[#F59E0B]',
    icon: <AlertTriangle className="h-4 w-4" />,
  },
  error: {
    border: 'border-red-200',
    iconBg: 'bg-red-50 text-[#EF4444]',
    icon: <AlertCircle className="h-4 w-4" />,
  },
};

export const ToastViewport: React.FC = () => {
  const { toasts, dismissToast } = useNotifications();

  if (toasts.length === 0) return null;

  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 sm:bottom-6 right-4 z-50 flex flex-col gap-2.5 w-[calc(100vw-2rem)] max-w-sm pointer-events-none"
    >
      {toasts.map((toast) => {
        const cfg = VARIANT_CONFIG[toast.variant];
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-start gap-3 rounded-xl border ${cfg.border} bg-white p-3.5 shadow-lg transition-all`}
          >
            <div className={`rounded-lg p-1.5 shrink-0 ${cfg.iconBg}`}>
              {cfg.icon}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-[#242521]">
                {toast.title}
              </p>
              {toast.description && (
                <p className="mt-0.5 text-xs text-[#5A5C56] leading-relaxed">
                  {toast.description}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              aria-label="Dismiss notification"
              className="rounded-md p-1 text-[#5A5C56] hover:bg-[#F0EDE5] hover:text-[#242521]"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
};
