import React from 'react';
import { AlertCircle, Inbox, RefreshCw } from 'lucide-react';

export const SkeletonCard: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    className={`rounded-2xl bg-[#141418] border border-white/[0.08] p-5 space-y-3 animate-pulse ${className}`}
  >
    <div className="h-3 w-24 rounded bg-white/[0.07]" />
    <div className="h-7 w-32 rounded bg-white/[0.1]" />
    <div className="h-3 w-48 rounded bg-white/[0.05]" />
  </div>
);

export const SkeletonTable: React.FC<{ rows?: number }> = ({ rows = 5 }) => (
  <div className="rounded-2xl bg-[#141418] border border-white/[0.08] overflow-hidden divide-y divide-white/[0.06]">
    {Array.from({ length: rows }).map((_, i) => (
      <div key={i} className="p-4 flex items-center justify-between gap-4 animate-pulse">
        <div className="flex items-center gap-3 flex-1">
          <div className="w-8 h-8 rounded-lg bg-white/[0.07]" />
          <div className="space-y-2 flex-1 max-w-md">
            <div className="h-3.5 w-3/4 rounded bg-white/[0.09]" />
            <div className="h-2.5 w-1/2 rounded bg-white/[0.05]" />
          </div>
        </div>
        <div className="h-6 w-20 rounded-full bg-white/[0.07]" />
      </div>
    ))}
  </div>
);

export const EmptyState: React.FC<{
  title: string;
  description: string;
  action?: React.ReactNode;
  icon?: React.ReactNode;
}> = ({ title, description, action, icon }) => (
  <div className="rounded-2xl bg-[#141418] border border-white/[0.08] p-10 text-center flex flex-col items-center justify-center gap-3">
    <div className="w-11 h-11 rounded-full bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-zinc-400">
      {icon || <Inbox className="w-5 h-5" />}
    </div>
    <h3 className="font-display text-base font-bold uppercase tracking-tight text-zinc-100">
      {title}
    </h3>
    <p className="text-sm text-zinc-400 max-w-md">{description}</p>
    {action && <div className="mt-2">{action}</div>}
  </div>
);

export const ErrorState: React.FC<{
  title?: string;
  message: string;
  onRetry?: () => void;
}> = ({ title = 'Unable to Load Operational Data', message, onRetry }) => (
  <div className="rounded-2xl bg-[#141418] border border-red-500/25 p-8 text-center flex flex-col items-center justify-center gap-3">
    <div className="w-11 h-11 rounded-full bg-red-500/10 border border-red-500/25 flex items-center justify-center text-red-400">
      <AlertCircle className="w-5 h-5" />
    </div>
    <h3 className="font-display text-base font-bold uppercase tracking-tight text-white">
      {title}
    </h3>
    <p className="text-xs font-mono text-zinc-400 max-w-md">{message}</p>
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        className="mt-2 editorial-btn-secondary px-5 py-2 inline-flex items-center gap-2"
      >
        <RefreshCw className="w-3.5 h-3.5" />
        Retry Request
      </button>
    )}
  </div>
);
