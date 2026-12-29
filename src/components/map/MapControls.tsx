import React from 'react';
import { Locate, RotateCcw, Filter } from 'lucide-react';

interface Props {
  onResetView: () => void;
  onToggleFilters: () => void;
  onClearRoute: () => void;
  hasRoute: boolean;
}

export const MapControls: React.FC<Props> = ({
  onResetView,
  onToggleFilters,
  onClearRoute,
  hasRoute,
}) => {
  return (
    <div className="flex items-center gap-2 bg-[#141418]/95 backdrop-blur-md border border-white/[0.12] rounded-full p-1.5 shadow-2xl">
      <button
        onClick={onToggleFilters}
        className="px-3 py-1.5 rounded-full bg-[#09090b] hover:bg-[#1c1c22] border border-white/[0.08] text-zinc-200 transition flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider"
        title="Toggle Map Filters"
      >
        <Filter className="w-3.5 h-3.5 text-blue-400" />
        <span className="hidden sm:inline">Filters</span>
      </button>

      <button
        onClick={onResetView}
        className="px-3 py-1.5 rounded-full bg-[#09090b] hover:bg-[#1c1c22] border border-white/[0.08] text-zinc-200 transition flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider"
        title="Reset Map Center"
      >
        <Locate className="w-3.5 h-3.5 text-emerald-400" />
        <span className="hidden sm:inline">Reset</span>
      </button>

      {hasRoute && (
        <button
          onClick={onClearRoute}
          className="px-3 py-1.5 rounded-full bg-[#09090b] hover:bg-red-500/15 border border-white/[0.08] text-red-400 transition flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider"
          title="Clear Active Route"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span className="hidden sm:inline">Clear</span>
        </button>
      )}
    </div>
  );
};
