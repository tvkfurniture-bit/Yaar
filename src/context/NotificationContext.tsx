import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { ToastMessage } from '../types';

export interface NotificationFeedItem extends ToastMessage {
  createdAt: string;
  read: boolean;
}

interface NotificationContextValue {
  toasts: ToastMessage[];
  history: NotificationFeedItem[];
  unreadCount: number;
  notify: (
    title: string,
    description?: string,
    variant?: ToastMessage['variant']
  ) => void;
  dismissToast: (id: string) => void;
  markAllRead: () => void;
}

const NotificationContext = createContext<NotificationContextValue | undefined>(
  undefined
);

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [history, setHistory] = useState<NotificationFeedItem[]>([
    {
      id: 'init-notif-1',
      title: 'Escrow Protection Active',
      description:
        'All HIREME bookings hold funds in simulated escrow until milestone approval.',
      variant: 'info',
      createdAt: new Date().toISOString(),
      read: false,
    },
  ]);

  const timersRef = useRef<Record<string, number>>({});

  const dismissToast = useCallback((id: string) => {
    if (timersRef.current[id]) {
      window.clearTimeout(timersRef.current[id]);
      delete timersRef.current[id];
    }
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const notify = useCallback(
    (
      title: string,
      description?: string,
      variant: ToastMessage['variant'] = 'success'
    ) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const entry: ToastMessage = { id, title, description, variant };

      setToasts((prev) => [...prev.slice(-3), entry]);
      setHistory((prev) => [
        { ...entry, createdAt: new Date().toISOString(), read: false },
        ...prev.slice(0, 19),
      ]);

      timersRef.current[id] = window.setTimeout(() => {
        dismissToast(id);
      }, 4200);
    },
    [dismissToast]
  );

  const markAllRead = useCallback(() => {
    setHistory((prev) => prev.map((item) => ({ ...item, read: true })));
  }, []);

  useEffect(() => {
    const timers = timersRef.current;
    return () => {
      Object.values(timers).forEach((timerId) => window.clearTimeout(timerId));
    };
  }, []);

  const unreadCount = history.filter((item) => !item.read).length;

  return (
    <NotificationContext.Provider
      value={{
        toasts,
        history,
        unreadCount,
        notify,
        dismissToast,
        markAllRead,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export function useNotifications(): NotificationContextValue {
  const ctx = useContext(NotificationContext);
  if (!ctx) {
    throw new Error(
      'useNotifications must be used inside a NotificationProvider'
    );
  }
  return ctx;
}
