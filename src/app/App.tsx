import React, { useEffect, useState } from 'react';
import { Providers } from './Providers';
import { resolveRoute } from './routes';

function getInitialPath(): string {
  if (typeof window === 'undefined') return '/';
  const hash = window.location.hash.replace(/^#/, '');
  if (hash) return hash;
  return window.location.pathname || '/';
}

const AppContent: React.FC = () => {
  const [currentPath, setCurrentPath] = useState<string>(getInitialPath);
  const [searchQuery, setSearchQuery] = useState<string>('');

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(getInitialPath());
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleNavigate = (newPath: string, query?: string) => {
    if (query !== undefined) {
      setSearchQuery(query);
    }
    setCurrentPath(newPath);

    if (typeof window !== 'undefined') {
      window.location.hash = newPath;
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const resolution = resolveRoute(currentPath, handleNavigate, searchQuery);

  return <>{resolution.renderedComponent}</>;
};

export const App: React.FC = () => {
  return (
    <Providers>
      <AppContent />
    </Providers>
  );
};
