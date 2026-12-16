import React from 'react';
import { NotificationProvider } from '../context/NotificationContext';
import { MarketplaceProvider } from '../context/MarketplaceContext';
import { AuthProvider } from '../context/AuthContext';

interface ProvidersProps {
  children: React.ReactNode;
}

export const Providers: React.FC<ProvidersProps> = ({ children }) => {
  return (
    <NotificationProvider>
      <MarketplaceProvider>
        <AuthProvider>{children}</AuthProvider>
      </MarketplaceProvider>
    </NotificationProvider>
  );
};
