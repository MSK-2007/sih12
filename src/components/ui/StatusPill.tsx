import React from 'react';

interface StatusPillProps {
  label: string;
  tone?: 'emerald' | 'blue' | 'amber' | 'red' | 'zinc';
  pulse?: boolean;
  className?: string;
}

const TONE_STYLES: Record<NonNullable<StatusPillProps['tone']>, { container: string; dot: string }> = {
  emerald: {
    container: 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400',
    dot: 'bg-emerald-400',
  },
  blue: {
    container: 'bg-blue-500/10 border-blue-500/25 text-blue-400',
    dot: 'bg-blue-400',
  },
  amber: {
    container: 'bg-amber-500/10 border-amber-500/25 text-amber-400',
    dot: 'bg-amber-400',
  },
  red: {
    container: 'bg-red-500/10 border-red-500/25 text-red-400',
    dot: 'bg-red-400',
  },
  zinc: {
    container: 'bg-white/[0.04] border-white/[0.1] text-zinc-300',
    dot: 'bg-zinc-400',
  },
};

export const StatusPill: React.FC<StatusPillProps> = ({
  label,
  tone = 'zinc',
  pulse = false,
  className = '',
}) => {
  const styles = TONE_STYLES[tone];
  return (
    <span
      className={`inline-flex items-center gap-2 px-3 py-1 rounded-full border font-mono text-[11px] font-medium uppercase tracking-[0.12em] ${styles.container} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${styles.dot} ${pulse ? 'animate-pulse' : ''}`} />
      <span>{label}</span>
    </span>
  );
};
