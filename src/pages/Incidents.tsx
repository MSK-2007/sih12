import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useIncidents } from '../hooks/useIncidents';
import { IncidentCard } from '../components/incidents/IncidentCard';
import { IncidentTable } from '../components/incidents/IncidentTable';
import { IncidentFilters } from '../components/incidents/IncidentFilters';
import { SkeletonCard, EmptyState, ErrorState } from '../components/ui/States';
import { Plus, LayoutGrid, Table, Radio, AlertTriangle } from 'lucide-react';
import { KineticPageHeader } from '../components/kinetic/KineticPageHeader';

export const IncidentsPage: React.FC = () => {
  const { incidents, filters, loading, error, updateFilters, refetch } = useIncidents();
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');

  const activeIncidents = incidents.filter((i) => i.status !== 'RESOLVED' && i.status !== 'CLOSED');
  const criticalCount = activeIncidents.filter((i) => i.priorityLevel === 'CRITICAL').length;
  const highCount = activeIncidents.filter((i) => i.priorityLevel === 'HIGH').length;
  const awaitingCount = activeIncidents.filter(
    (i) => i.status === 'REPORTED' || i.status === 'ANALYSING' || i.status === 'PRIORITIZED' || i.status === 'AWAITING_DISPATCH'
  ).length;

  return (
    <div className="max-w-7xl mx-auto space-y-6 px-4 sm:px-6 lg:px-8 py-8 pb-16 animate-fade-in">
      <KineticPageHeader
        title="Incident Queue"
        subtitle="Realtime emergency intake, priority scoring, and active dispatch stream."
        marqueeText="EMERGENCY INCIDENT QUEUE"
        icon={<Radio className="w-5 h-5" />}
        actions={
          <div className="flex items-center gap-3">
            <div className="bg-[#141418] border border-white/[0.08] p-1 rounded-full flex items-center gap-1">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded-full transition ${
                  viewMode === 'grid' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'
                }`}
                title="Grid Card View"
              >
                <LayoutGrid className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => setViewMode('table')}
                className={`p-2 rounded-full transition ${
                  viewMode === 'table' ? 'bg-white text-black' : 'text-zinc-400 hover:text-white'
                }`}
                title="Tabular Desk View"
              >
                <Table className="w-3.5 h-3.5" />
              </button>
            </div>
            <Link
              to="/incidents/create"
              className="editorial-btn-primary px-5 py-2.5 inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              Intake Emergency
            </Link>
          </div>
        }
      />

      {/* KPI Counters Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="editorial-card p-5">
          <span className="font-mono text-[10px] text-zinc-500 uppercase tracking-[0.14em]">Total Active</span>
          <p className="font-display text-3xl font-extrabold text-white mt-2 kinetic-readout">{activeIncidents.length}</p>
        </div>
        <div className="editorial-card p-5 border-red-500/25">
          <span className="font-mono text-[10px] text-red-400 uppercase tracking-[0.14em] flex items-center gap-1.5">
            <AlertTriangle className="w-3.5 h-3.5" />
            Critical Priority
          </span>
          <p className="font-display text-3xl font-extrabold text-red-400 mt-2 kinetic-readout">{criticalCount}</p>
        </div>
        <div className="editorial-card p-5 border-amber-500/25">
          <span className="font-mono text-[10px] text-amber-400 uppercase tracking-[0.14em]">High Priority</span>
          <p className="font-display text-3xl font-extrabold text-amber-400 mt-2 kinetic-readout">{highCount}</p>
        </div>
        <div className="editorial-card p-5">
          <span className="font-mono text-[10px] text-zinc-500 uppercase tracking-[0.14em]">Awaiting Dispatch</span>
          <p className="font-display text-3xl font-extrabold text-blue-400 mt-2 kinetic-readout">{awaitingCount}</p>
        </div>
      </div>

      {/* Search & Filter Component */}
      <IncidentFilters
        filters={filters}
        onChange={updateFilters}
        onReset={() =>
          updateFilters({
            searchQuery: '',
            emergencyType: 'ALL',
            priorityLevel: 'ALL',
            status: 'ALL',
            injuryLevel: 'ALL',
            sortBy: 'priority_score',
            sortOrder: 'desc',
          })
        }
      />

      {/* Main List Rendering */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : error ? (
        <ErrorState message={error} onRetry={() => refetch()} />
      ) : incidents.length === 0 ? (
        <EmptyState
          title="No Incidents Match Criteria"
          description="Adjust your search or filter parameters to inspect active or archived incidents."
        />
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {incidents.map((incident) => (
            <IncidentCard key={incident.id} incident={incident} />
          ))}
        </div>
      ) : (
        <IncidentTable incidents={incidents} />
      )}
    </div>
  );
};

export default IncidentsPage;
