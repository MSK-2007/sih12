import React, { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import { simulationEngine } from '../../simulation/SimulationEngine';
import {
  BackendConnectionState,
  getBackendConnectionState,
  subscribeBackendConnection,
} from '../../services/supabase';

interface Props {
  onResetDemo?: () => void;
}

export const DemoBanner: React.FC<Props> = ({ onResetDemo }) => {
  const isRunning = simulationEngine.getActiveRun()?.status === 'RUNNING';
  const [backendState, setBackendState] = useState<BackendConnectionState>(() =>
    getBackendConnectionState()
  );

  useEffect(() => {
    return subscribeBackendConnection(setBackendState);
  }, []);

  const handleReset = async () => {
    await simulationEngine.resetSimulation();
    if (onResetDemo) onResetDemo();
    window.location.reload();
  };

  const isLive = backendState.mode === 'LIVE';
  const isOfflineError = backendState.mode === 'OFFLINE';
  const isCached = backendState.mode === 'CACHED';

  const dotClass = isLive
    ? 'bg-emerald-400'
    : isCached
    ? 'bg-blue-400'
    : isOfflineError
    ? 'bg-amber-400'
    : 'bg-amber-500 animate-pulse';

  const labelText = isLive
    ? 'LIVE SUPABASE CONNECTED'
    : isCached
    ? 'SUPABASE BACKEND READY'
    : isOfflineError
    ? 'BACKEND OFFLINE (FALLBACK CACHE)'
    : 'SIMULATION MODE';

  const detailText = isLive
    ? `Operating on live database (${backendState.host})`
    : isCached
    ? `Connected to ${backendState.host} — sign in for live operational streams`
    : isOfflineError
    ? `Unable to reach ${backendState.host} — showing local fallback state`
    : 'All emergency data shown is simulated for platform evaluation';

  return (
    <div className="bg-[#111114] border-b border-white/[0.08] px-4 md:px-6 py-1.5 flex flex-col sm:flex-row items-center justify-between gap-2 text-[11px] font-mono">
      <div className="flex items-center gap-2.5 min-w-0">
        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotClass}`} />
        <span className="font-semibold uppercase tracking-[0.12em] text-zinc-200 whitespace-nowrap">
          {labelText}
        </span>
        <span className="hidden md:inline text-zinc-500 truncate">
          // {detailText}
        </span>
        {isRunning && (
          <span className="px-2 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400 text-[10px] font-semibold uppercase tracking-wider">
            ACTIVE SIMULATION
          </span>
        )}
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={handleReset}
          className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#18181d] hover:bg-[#24242c] border border-white/[0.08] hover:border-white/[0.18] text-zinc-300 hover:text-white text-[10px] font-medium uppercase tracking-wider transition"
          title="Reset demo/simulation state"
        >
          <RefreshCw className="w-3 h-3" />
          Reset Demo
        </button>
      </div>
    </div>
  );
};
