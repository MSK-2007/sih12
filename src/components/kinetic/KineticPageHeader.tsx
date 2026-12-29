import React from 'react';

interface Props {
  /** Page title — shown in Syne, editorial uppercase */
  title: string;
  /** Short subtitle in Plus Jakarta Sans */
  subtitle?: string;
  /** Optional eyebrow label (e.g. // LIVE OPERATIONAL COMMAND) */
  marqueeText?: string;
  /** Optional leading icon (lucide element) */
  icon?: React.ReactNode;
  /** Optional right-side action buttons/content */
  actions?: React.ReactNode;
}

/**
 * KineticPageHeader — Editorial Architectural Page Header (manishsk.in design language).
 */
export const KineticPageHeader: React.FC<Props> = ({
  title,
  subtitle,
  marqueeText,
  icon,
  actions,
}) => {
  const eyebrow = marqueeText ? `// ${marqueeText.toUpperCase()}` : '// RESQAI OPERATIONAL MODULE';

  return (
    <div className="mb-6 pb-6 border-b border-white/[0.08]">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-2 min-w-0">
          <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.18em] text-zinc-500">
            <span className="w-1.5 h-1.5 rounded-full bg-blue-500 shrink-0" />
            <span className="truncate">{eyebrow}</span>
          </div>

          <div className="flex items-center gap-3.5">
            {icon && (
              <div className="w-10 h-10 rounded-xl bg-[#141418] border border-white/[0.08] text-blue-400 flex items-center justify-center shrink-0">
                {icon}
              </div>
            )}
            <h1 className="font-display text-2xl sm:text-3xl md:text-4xl font-extrabold uppercase tracking-[-0.03em] text-white leading-[1.05]">
              {title}
            </h1>
          </div>

          {subtitle && (
            <p className="font-body text-xs sm:text-sm text-zinc-400 max-w-2xl">
              {subtitle}
            </p>
          )}
        </div>

        {actions && (
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            {actions}
          </div>
        )}
      </div>
    </div>
  );
};

export default KineticPageHeader;
