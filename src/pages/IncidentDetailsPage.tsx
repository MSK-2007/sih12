import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { useIncident } from '../hooks/useIncident';
import { IncidentDetails } from '../components/incidents/IncidentDetails';
import { ErrorState } from '../components/ui/States';
import { ArrowLeft, Radio } from 'lucide-react';

export const IncidentDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { incident, loading, error, refetch, changeStatus } = useIncident(id);

  if (loading) {
    return (
      <div className="p-16 text-center max-w-4xl mx-auto space-y-3">
        <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="font-mono text-zinc-400 text-xs uppercase tracking-[0.14em]">
          Loading Incident Dossier...
        </p>
      </div>
    );
  }

  if (error || !incident) {
    return (
      <div className="max-w-xl mx-auto my-12 px-4">
        <ErrorState
          title="Incident Not Found"
          message={error || 'The requested incident ID does not exist or could not be loaded.'}
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 px-4 sm:px-6 lg:px-8 py-8 pb-16 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-white/[0.08]">
        <div className="flex items-center gap-3">
          <Link
            to="/incidents"
            className="w-9 h-9 rounded-full bg-[#141418] border border-white/[0.08] hover:border-white/[0.2] flex items-center justify-center text-zinc-300 hover:text-white transition"
            title="Back to Incidents"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500">
              // INCIDENT DOSSIER
            </p>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold uppercase tracking-tight text-white flex items-center gap-2">
              <Radio className="w-4 h-4 text-blue-400" />
              <span>{incident.incidentNumber}</span>
            </h1>
          </div>
        </div>
      </div>

      <IncidentDetails incident={incident} onStatusChange={changeStatus} />
    </div>
  );
};
