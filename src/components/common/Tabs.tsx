import React from 'react';

export interface TabOption<T extends string = string> {
  id: T;
  label: string;
  count?: number;
  icon?: React.ReactNode;
}

interface TabsProps<T extends string = string> {
  tabs: TabOption<T>[];
  activeTab: T;
  onChange: (tabId: T) => void;
  variant?: 'pill' | 'underline';
  className?: string;
}

export function Tabs<T extends string = string>({
  tabs,
  activeTab,
  onChange,
  variant = 'pill',
  className = '',
}: TabsProps<T>) {
  if (variant === 'underline') {
    return (
      <div
        role="tablist"
        className={`flex items-center gap-6 border-b border-[#E2DED4] overflow-x-auto no-scrollbar ${className}`}
      >
        {tabs.map((tab) => {
          const isActive = tab.id === activeTab;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onChange(tab.id)}
              className={[
                'inline-flex items-center gap-2 py-3 text-sm font-semibold border-b-2 transition-colors whitespace-nowrap',
                isActive
                  ? 'border-[#38765A] text-[#38765A]'
                  : 'border-transparent text-[#5A5C56] hover:text-[#242521]',
              ].join(' ')}
            >
              {tab.icon}
              <span>{tab.label}</span>
              {typeof tab.count === 'number' && (
                <span
                  className={[
                    'rounded-full px-2 py-0.5 text-[11px] font-bold',
                    isActive
                      ? 'bg-[#EBF3EF] text-[#244E3B]'
                      : 'bg-[#F0EDE5] text-[#5A5C56]',
                  ].join(' ')}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="tablist"
      className={`inline-flex max-w-full items-center gap-1.5 rounded-xl bg-[#F0EDE5] p-1 border border-[#E2DED4] overflow-x-auto ${className}`}
    >
      {tabs.map((tab) => {
        const isActive = tab.id === activeTab;
        return (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(tab.id)}
            className={[
              'inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs sm:text-sm font-semibold transition-all whitespace-nowrap',
              isActive
                ? 'bg-white text-[#242521] shadow-sm'
                : 'text-[#5A5C56] hover:text-[#242521]',
            ].join(' ')}
          >
            {tab.icon}
            <span>{tab.label}</span>
            {typeof tab.count === 'number' && (
              <span
                className={[
                  'rounded-full px-1.5 py-0.5 text-[11px] font-bold',
                  isActive
                    ? 'bg-[#EBF3EF] text-[#38765A]'
                    : 'bg-white/70 text-[#5A5C56]',
                ].join(' ')}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
