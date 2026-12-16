import React, { createContext, useContext, useState } from 'react';
import { AccountMode, PersonaId, User } from '../types';
import {
  loadPersonaFromStorage,
  savePersonaToStorage,
} from '../utils/storage';
import { useMarketplace } from './MarketplaceContext';
import { useNotifications } from './NotificationContext';

interface AuthContextValue {
  activePersona: PersonaId;
  currentUser: User | null;
  preferredMode: AccountMode;
  setPreferredMode: (mode: AccountMode) => void;
  switchPersona: (persona: PersonaId) => void;
  isAuthModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
}

const PERSONA_USER_MAP: Record<PersonaId, string | null> = {
  guest: null,
  'worker-priya': 'user-priya',
  'customer-rahul': 'user-rahul',
  'business-techcorp': 'user-techcorp',
  'admin-super': 'user-admin',
};

const PERSONA_LABELS: Record<PersonaId, string> = {
  guest: 'Guest Visitor',
  'worker-priya': 'Priya Sharma (Worker)',
  'customer-rahul': 'Rahul Sen (Customer)',
  'business-techcorp': 'TechCorp India (B2B)',
  'admin-super': 'HIREME Admin Superuser',
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { users } = useMarketplace();
  const { notify } = useNotifications();

  const [activePersona, setActivePersona] = useState<PersonaId>(() =>
    loadPersonaFromStorage<PersonaId>('guest')
  );
  const [preferredMode, setPreferredMode] = useState<AccountMode>('BOTH');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  const targetUserId = PERSONA_USER_MAP[activePersona];
  const currentUser =
    targetUserId !== null
      ? users.find((u) => u.id === targetUserId) ?? null
      : null;

  const switchPersona = (persona: PersonaId) => {
    setActivePersona(persona);
    savePersonaToStorage(persona);
    notify(
      'Persona Switched',
      `Active view: ${PERSONA_LABELS[persona]}`,
      'info'
    );
  };

  return (
    <AuthContext.Provider
      value={{
        activePersona,
        currentUser,
        preferredMode,
        setPreferredMode,
        switchPersona,
        isAuthModalOpen,
        openAuthModal: () => setIsAuthModalOpen(true),
        closeAuthModal: () => setIsAuthModalOpen(false),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider');
  }
  return ctx;
}
