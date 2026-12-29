import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { IncidentForm } from '../components/incidents/IncidentForm';
import { CreateIncidentInput } from '../types/incident';
import { createIncident } from '../services/incidents';
import { ArrowLeft, Shield } from 'lucide-react';

export const CreateIncidentPage: React.FC = () => {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (input: CreateIncidentInput) => {
    setSubmitting(true);
    setError(null);
    try {
      const created = await createIncident(input);
      navigate(`/incidents/${created.id}`);
    } catch (err: any) {
      setError(err?.message || 'Failed to submit incident report');
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 px-4 sm:px-6 lg:px-8 py-8 pb-16 max-w-4xl mx-auto animate-fade-in">
      <div className="flex items-center gap-3 pb-5 border-b border-white/[0.08]">
        <Link
          to="/incidents"
          className="w-9 h-9 rounded-full bg-[#141418] border border-white/[0.08] hover:border-white/[0.2] flex items-center justify-center text-zinc-300 hover:text-white transition"
          title="Back to Incidents"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>
        <div>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-zinc-500">
            // NEW INCIDENT INTAKE
          </p>
          <h1 className="font-display text-xl sm:text-2xl font-extrabold text-white tracking-tight uppercase flex items-center gap-2">
            <Shield className="w-4 h-4 text-blue-400" />
            <span>Intake Emergency Report</span>
          </h1>
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl border border-red-500/30 bg-red-500/10 text-red-300 font-mono text-xs">
          {error}
        </div>
      )}

      <div className="editorial-card p-6 sm:p-8">
        <IncidentForm onSubmit={handleSubmit} loading={submitting} />
      </div>
    </div>
  );
};
