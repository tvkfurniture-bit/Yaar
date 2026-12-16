import React, { createContext, useContext, useEffect, useState } from 'react';
import { AccountMode, PersonaId, User } from '../types';
import { useMarketplace } from './MarketplaceContext';
import { loadPersonaFromStorage, savePersonaToStorage } from '../utils/storage';

interface AuthContextValue {
  activePersona: PersonaId;
  currentUser: User | null;
  switchPersona: (persona: PersonaId) => void;
  rolePreference: AccountMode;
  setRolePreference: (mode: AccountMode) => void;
  isAuthModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const PERSONA_USER_ID_MAP: Record<PersonaId, string | null> = {
  guest: null,
  'worker-priya': 'user-priya',
  'customer-rahul': 'user-rahul',
  'business-techcorp': 'user-techcorp',
  'admin-super': 'user-admin',
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { users } = useMarketplace();
  const [activePersona, setActivePersona] = useState<PersonaId>(() =>
    loadPersonaFromStorage<PersonaId>('guest')
  );
  const [rolePreference, setRolePreference] = useState<AccountMode>('BOTH');
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);

  useEffect(() => {
    savePersonaToStorage(activePersona);
  }, [activePersona]);

  const mappedUserId = PERSONA_USER_ID_MAP[activePersona];
  const currentUser =
    mappedUserId !== null
      ? users.find((u) => u.id === mappedUserId) ?? null
      : null;

  const switchPersona = (persona: PersonaId) => {
    setActivePersona(persona);
    if (persona === 'worker-priya') setRolePreference('EARN');
    else if (persona === 'customer-rahul' || persona === 'business-techcorp')
      setRolePreference('HIRE');
    else if (persona === 'admin-super') setRolePreference('ADMIN');
  };

  return (
    <AuthContext.Provider
      value={{
        activePersona,
        currentUser,
        switchPersona,
        rolePreference,
        setRolePreference,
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
