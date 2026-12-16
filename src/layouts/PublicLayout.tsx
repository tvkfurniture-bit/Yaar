import React from 'react';
import { PersonaSwitcherBar } from '../components/navigation/PersonaSwitcherBar';
import { Navbar } from '../components/navigation/Navbar';
import { Footer } from '../components/navigation/Footer';
import { MobileBottomNav } from '../components/navigation/MobileBottomNav';
import { ToastViewport } from '../components/common/Toast';

interface PublicLayoutProps {
  currentPath: string;
  onNavigate: (path: string) => void;
  children: React.ReactNode;
}

export const PublicLayout: React.FC<PublicLayoutProps> = ({
  currentPath,
  onNavigate,
  children,
}) => {
  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#242521]">
      <PersonaSwitcherBar onNavigate={onNavigate} />
      <Navbar currentPath={currentPath} onNavigate={onNavigate} />

      <main className="flex-1 w-full pb-20 md:pb-8">{children}</main>

      <Footer onNavigate={onNavigate} />
      <MobileBottomNav currentPath={currentPath} onNavigate={onNavigate} />
      <ToastViewport />
    </div>
  );
};
