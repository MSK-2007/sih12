import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useReallocation } from '../hooks/useReallocation';
import { ReallocationReviewModal } from '../components/reallocation/ReallocationReviewModal';
import { EmptyState } from '../components/ui/States';
import { Clock, AlertTriangle, RefreshCw, ArrowLeft } from 'lucide-react';
import { KineticPageHeader } from '../components/kinetic/KineticPageHeader';

export const ReallocationHistoryPage: React.FC = () => {
  const { history, analysis, loading, confirming, error, loadHistory, analyze, confirm, reject, clearAnalysis } =
    useReallocation();

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  const statusBadge = (status: string) => {
    if (status === 'REALLOCATION_RECOMMENDED')
      return <span className="px-3 py-1 font-mono text-[10px] font-semibold rounded-full bg-amber-500/15 border border-amber-500/30 text-amber-400">PENDING REVIEW</span>;
    if (status === 'NO_REALLOCATION_REQUIRED')
      return <span className="px-3 py-1 font-mono text-[10px] font-semibold rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400">NO ACTION NEEDED</span>;
    if (status === 'NO_FEASIBLE_REALLOCATION')
      return <span className="px-3 py-1 font-mono text-[10px] font-semibold rounded-full bg-red-500/15 border border-red-500/30 text-red-400">NO FEASIBLE OPTION</span>;
    return <span className="px-3 py-1 font-mono text-[10px] font-semibold rounded-full bg-white/[0.06] text-zinc-300 border border-white/[0.1]">{status.replace(/_/g, ' ')}</span>;
  };

  const isDev = import.meta.env.DEV;

  return (
    <div className="max-w-7xl mx-auto space-y-6 px-4 sm:px-6 lg:px-8 py-8 pb-16 animate-fade-in">
      <KineticPageHeader
        title="Reallocation Log"
        subtitle="Audit log of dynamic resource reallocation analyses and quality gain decisions."
        marqueeText="DYNAMIC REALLOCATION"
        icon={<RefreshCw className="w-5 h-5" />}
        actions={
          <div className="flex items-center gap-2.5 font-mono text-xs">
            <Link
              to="/incidents"
              className="w-9 h-9 bg-[#141418] border border-white/[0.08] hover:border-white/[0.2] rounded-full text-zinc-300 hover:text-white flex items-center justify-center transition"
              title="Back to Incidents"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <button
              onClick={() => loadHistory()}
              className="editorial-btn-secondary px-4 py-2 inline-flex items-center gap-2"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Refresh
            </button>
            {isDev && (
              <button
                onClick={() => analyze()}
                disabled={loading}
                className="editorial-btn-primary px-4 py-2 inline-flex items-center gap-2 disabled:opacity-50"
                title="[DEV MODE ONLY] Trigger reallocation analysis"
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                Run Analysis
              </button>
            )}
          </div>
        }
      />

      {history.length === 0 ? (
        <EmptyState
          title="No Reallocation Events Recorded"
          description="Events populate automatically when concurrent incidents create fleet coverage conflicts."
          icon={<Clock className="w-5 h-5" />}
        />
      ) : (
        <div className="editorial-card overflow-hidden">
          <div className="overflow-x-auto font-mono text-xs">
            <table className="w-full">
              <thead>
                <tr className="border-b border-white/[0.08] bg-[#111114] text-zinc-500">
                  <th className="text-left px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.14em]">Time</th>
                  <th className="text-left px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.14em]">Trigger Incident</th>
                  <th className="text-left px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.14em]">Priority</th>
                  <th className="text-left px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.14em]">Status</th>
                  <th className="text-left px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.14em]">Quality Δ</th>
                  <th className="text-left px-5 py-3.5 text-[10px] font-semibold uppercase tracking-[0.14em]">Resources Affected</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06] bg-[#141418]">
                {history.map((rec) => (
                  <tr key={rec.id} className="hover:bg-[#1c1c22] transition">
                    <td className="px-5 py-3.5 text-zinc-400">
                      {new Date(rec.createdAt).toLocaleTimeString()}
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-white">{rec.triggerIncidentNumber}</td>
                    <td className="px-5 py-3.5">
                      <span className={`font-semibold ${rec.triggerPriorityLevel === 'CRITICAL' ? 'text-red-400' : rec.triggerPriorityLevel === 'HIGH' ? 'text-amber-400' : 'text-blue-400'}`}>
                        {rec.triggerPriorityLevel}
                      </span>
                    </td>
                    <td className="px-5 py-3.5">{statusBadge(rec.status)}</td>
                    <td className="px-5 py-3.5 font-semibold">
                      <span className={rec.improvement > 0 ? 'text-emerald-400' : 'text-zinc-400'}>
                        {rec.improvement > 0 ? '+' : ''}{rec.improvement} pts
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-zinc-400">
                      {rec.affectedResources.map((r) => r.resourceCode).join(', ') || '—'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {analysis && analysis.status === 'REALLOCATION_RECOMMENDED' && (
        <ReallocationReviewModal
          recommendation={analysis}
          confirming={confirming}
          error={error}
          onConfirm={confirm}
          onReject={reject}
          onClose={clearAnalysis}
        />
      )}
    </div>
  );
};

export default ReallocationHistoryPage;
