import React from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface StatusBadgeProps {
  published: boolean;
  onClick?: () => void;
}

export const StatusBadge: React.FC<StatusBadgeProps> = ({ published, onClick }) => {
  const cls = published
    ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border-emerald-200'
    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 border-slate-200';

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg border transition-colors ${cls}`}
      >
        {published ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
        <span>{published ? 'Published' : 'Draft'}</span>
      </button>
    );
  }

  return (
    <span className={`inline-flex items-center gap-1 text-xs font-bold px-2.5 py-0.5 rounded-full border ${cls}`}>
      {published ? 'Published' : 'Draft'}
    </span>
  );
};
