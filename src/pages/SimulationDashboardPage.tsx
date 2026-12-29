import React, { useState, useEffect } from 'react';
import { useSimulation } from '../hooks/useSimulation';
import { useIncidents } from '../hooks/useIncidents';
import { useResources } from '../hooks/useResources';
import { SimulationBanner } from '../components/simulation/SimulationBanner';
import { SimulationClockCard } from '../components/simulation/SimulationClockCard';
import { SimulationControls } from '../components/simulation/SimulationControls';
import { ScenarioSelector } from '../components/simulation/ScenarioSelector';
import { EventTimeline } from '../components/simulation/EventTimeline';
import { SimulationMetricsPanel } from '../components/simulation/SimulationMetricsPanel';
import { ManualEventPanel } from '../components/simulation/ManualEventPanel';
import { DemoModePanel } from '../components/simulation/DemoModePanel';
import { EmergencyMap } from '../components/map/EmergencyMap';
import { Shield, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { KineticPageHeader } from '../components/kinetic/KineticPageHeader';
import { fetchAssignments } from '../services/assignments';
import { ResourceAssignment } from '../types/assignment';

import { InteractiveDemoRunner } from '../components/simulation/InteractiveDemoRunner';

export const SimulationDashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    scenarios,
    status,
    currentTime,
    metrics,
    events,
    speed,
    initialize,
    start,
    pause,
    resume,
    step,
    stop,
    reset,
    setSpeed,
    triggerManual,
    runState,
  } = useSimulation();

  const { incidents, refetch: refetchIncidents } = useIncidents();
  const { resources } = useResources();

  const [selectedScenarioId, setSelectedScenarioId] = useState<string>('urban-surge');
  const [selectedIncidentId, setSelectedIncidentId] = useState<string | null>(null);
  const [assignments, setAssignments] = useState<ResourceAssignment[]>([]);

  // Re-fetch incidents whenever simulation injects a new one.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (runState?.incidentIds && runState.incidentIds.length > 0) {
      refetchIncidents();
    }
  }, [runState?.incidentIds?.length]);

  // Reset selected incident when active run changes or clears
  useEffect(() => {
    if (!runState || !runState.incidentIds || runState.incidentIds.length === 0) {
      setSelectedIncidentId(null);
    }
  }, [runState?.id, runState?.incidentIds?.length]);

  // Load assignments reactively to map resources to the selected incident
  useEffect(() => {
    const loadAssignments = async () => {
      try {
        const data = await fetchAssignments();
        setAssignments(data);
      } catch (err) {
        console.error('Error fetching assignments on simulation page:', err);
      }
    };
    loadAssignments();
  }, [runState?.incidentIds?.length, incidents]);

  const handleSelectScenario = async (id: string) => {
    setSelectedScenarioId(id);
    setSelectedIncidentId(null);
    await initialize(id, 'AUTOMATIC');
  };

  const handleStartDemo = async () => {
    setSelectedScenarioId('urban-surge');
    setSelectedIncidentId(null);
    await initialize('urban-surge', 'AUTOMATIC');
    await start();
  };

  const isRunning = status === 'RUNNING';

  // Filter incidents for display
  const simIncidents = incidents.filter((i) => runState?.incidentIds?.includes(i.id));
  const displayedIncidents = selectedIncidentId
    ? simIncidents.filter((i) => i.id === selectedIncidentId)
    : simIncidents;

  // Filter resources to only show those assigned to the selected incident, or all resources if none selected
  const displayedResources = selectedIncidentId
    ? resources.filter((r) => {
        const asgn = assignments.find(
          (a) => a.resourceId === r.id && 
                 a.incidentId === selectedIncidentId && 
                 (a.assignmentStatus === 'DISPATCHED' || a.assignmentStatus === 'IN_PROGRESS')
        );
        return !!asgn;
      })
    : resources;

  const selectedInc = incidents.find((i) => i.id === selectedIncidentId);
  const mapCenter: [number, number] | undefined = selectedInc
    ? [selectedInc.latitude, selectedInc.longitude]
    : undefined;
  const mapZoom = selectedInc ? 15 : undefined;

  return (
    <div className="max-w-7xl mx-auto space-y-6 px-4 sm:px-6 lg:px-8 py-8 pb-16 animate-fade-in">
      {/* Simulation Warning Banner */}
      <SimulationBanner />

      {/* Editorial Header */}
      <KineticPageHeader
        title="Simulation Engine"
        subtitle="Controlled scenario runner — Intake → Priority → Allocation → Reallocation → Alerts."
        marqueeText="EMERGENCY SIMULATION"
        icon={<Shield className="w-5 h-5" />}
      />

      {/* Guided Hackathon Demo Panel */}
      <DemoModePanel onStartDemo={handleStartDemo} isRunning={isRunning} />

      {/* Interactive 13-Step End-to-End Demo Pipeline Runner */}
      <InteractiveDemoRunner />

      {/* Clock & Speed Bar */}
      <SimulationClockCard
        currentTime={currentTime}
        status={status}
        speed={speed}
        onSpeedChange={setSpeed}
      />

      {/* Scenario Execution Controls */}
      <SimulationControls
        status={status}
        onStart={start}
        onPause={pause}
        onResume={resume}
        onStep={step}
        onReset={reset}
        onStop={stop}
      />

      {/* Predefined Scenarios Selector */}
      <ScenarioSelector
        scenarios={scenarios}
        selectedId={selectedScenarioId}
        onSelectScenario={handleSelectScenario}
        disabled={isRunning}
      />

      {/* Live Calculated Metrics */}
      <SimulationMetricsPanel metrics={metrics} />

      {/* Grid: Live Tactical Map & Event Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Tactical Map (2 cols) */}
        <div className="lg:col-span-2 editorial-card p-5 flex flex-col h-[520px]">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-white/[0.08] pb-3.5 mb-4">
            <div className="flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-blue-400" />
              <h2 className="font-display text-sm font-bold uppercase tracking-tight text-white">
                Simulated GIS Response Map
              </h2>
            </div>
            
            <div className="flex flex-wrap items-center gap-3">
              {selectedIncidentId && (
                <button
                  onClick={() => setSelectedIncidentId(null)}
                  className="editorial-btn-primary px-3 py-1 text-[10px]"
                >
                  Clear Selection [Show All]
                </button>
              )}

              <div className="flex items-center gap-2">
                <span className="font-mono text-[10px] uppercase tracking-wider text-zinc-500">
                  Focus:
                </span>
                <select
                  value={selectedIncidentId || 'ALL'}
                  onChange={(e) => setSelectedIncidentId(e.target.value === 'ALL' ? null : e.target.value)}
                  className="editorial-input font-mono text-[11px] px-3 py-1.5 uppercase cursor-pointer"
                >
                  <option value="ALL">SHOW ALL SCENARIO INCIDENTS ({simIncidents.length})</option>
                  {simIncidents.map((inc) => (
                    <option key={inc.id} value={inc.id}>
                      {inc.incidentNumber} - {inc.title.substring(0, 24)}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="flex-1 rounded-xl overflow-hidden border border-white/[0.08] relative">
            <EmergencyMap
              incidents={displayedIncidents}
              resources={displayedResources}
              selectedIncident={selectedInc}
              center={mapCenter}
              zoom={mapZoom}
              onSelectIncident={(i) => setSelectedIncidentId(i.id)}
              onSelectResource={(r) => navigate(`/resources/${r.id}`)}
            />
          </div>
        </div>

        {/* Scheduled Event Queue Timeline (1 col) */}
        <div className="lg:col-span-1">
          <EventTimeline
            events={events}
            activeIncidentTitles={simIncidents.map((i) => i.title)}
            selectedIncidentTitle={selectedInc?.title || null}
            onSelectIncidentByTitle={(title) => {
              const matched = simIncidents.find((i) => i.title === title);
              if (matched) {
                setSelectedIncidentId(matched.id);
              }
            }}
          />
        </div>
      </div>

      {/* Manual Event Injection Panel */}
      <ManualEventPanel onTrigger={triggerManual} />
    </div>
  );
};

export default SimulationDashboardPage;

