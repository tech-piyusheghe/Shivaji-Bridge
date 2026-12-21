import React from 'react';
import { LucideIcon } from 'lucide-react';

interface SectionHeaderProps {
  badge: string;
  badgeIcon?: LucideIcon;
  title: string;
  subtitle?: string;
  align?: 'center' | 'left';
  light?: boolean;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  badge,
  badgeIcon: Icon,
  title,
  subtitle,
  align = 'center',
  light = false,
}) => {
  const isCentered = align === 'center';

  return (
    <div className={isCentered ? 'text-center max-w-2xl mx-auto' : 'max-w-2xl'}>
      <div
        className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold tracking-wide mb-3 border ${
          light
            ? 'bg-saffron-500/15 text-gold-300 border-saffron-400/30'
            : 'bg-saffron-50 text-saffron-700 border-saffron-200/80'
        }`}
      >
        {Icon && <Icon className="w-3.5 h-3.5 shrink-0" />}
        <span>{badge}</span>
      </div>

      <h2
        className={`text-2xl sm:text-3xl lg:text-4xl font-extrabold leading-snug tracking-tight ${
          light ? 'text-white' : 'text-navy-900'
        }`}
      >
        {title}
      </h2>

      <div
        className={`mt-3 flex items-center gap-1.5 ${isCentered ? 'justify-center' : 'justify-start'}`}
      >
        <span className="h-1 w-10 rounded-full bg-saffron-500" />
        <span className="h-1 w-2.5 rounded-full bg-gold-400" />
      </div>

      {subtitle && (
        <p
          className={`mt-3 text-sm sm:text-base leading-relaxed ${
            light ? 'text-navy-200' : 'text-slate-600'
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
};
