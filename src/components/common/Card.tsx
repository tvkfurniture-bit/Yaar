import React from 'react';

export type CardSurface = 'default' | 'sand' | 'tint';
export type CardPadding = 'none' | 'sm' | 'md' | 'lg';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  surface?: CardSurface;
  padding?: CardPadding;
  hoverable?: boolean;
}

const SURFACE_CLASSES: Record<CardSurface, string> = {
  default: 'bg-white border-[#E2DED4]',
  sand: 'bg-[#F0EDE5] border-[#E2DED4]',
  tint: 'bg-[#EBF3EF] border-[#38765A]/20',
};

const PADDING_CLASSES: Record<CardPadding, string> = {
  none: 'p-0',
  sm: 'p-3.5',
  md: 'p-5',
  lg: 'p-6 sm:p-7',
};

export const Card: React.FC<CardProps> = ({
  surface = 'default',
  padding = 'md',
  hoverable = false,
  className = '',
  children,
  ...rest
}) => {
  return (
    <div
      className={[
        'rounded-2xl border shadow-soft transition-all duration-200',
        SURFACE_CLASSES[surface],
        PADDING_CLASSES[padding],
        hoverable
          ? 'hover:border-[#38765A]/45 hover:-translate-y-0.5 hover:shadow-md cursor-pointer'
          : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {children}
    </div>
  );
};
