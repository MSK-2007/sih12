import { useState, useEffect, useCallback } from 'react';
import { useResources } from '../hooks/useResources';
import { useIncidents } from '../hooks/useIncidents';
import { useResponderGps } from '../hooks/useResponderGps';
import { supabase, isSupabaseConfigured } from '../services/supabase';
import { Resource } from '../types/resource';
import { Incident } from '../types/incident';
import { ResourceAssignment } from '../types/assignment';
import { fetchAssignments } from '../services/assignments';
import { fetchHospitals } from '../services/hospitals';
import { Hospital } from '../types/hospital';

import { DriverUnitSelector } from '../components/driver/DriverUnitSelector';
import { DriverStatusControl } from '../components/driver/DriverStatusControl';
import { DriverDispatchPanel } from '../components/driver/DriverDispatchPanel';
import { DriverNavigationHUD } from '../components/driver/DriverNavigationHUD';
import { DriverFieldNotesPanel } from '../components/driver/DriverFieldNotesPanel';
import { DriverVehicleTelemetryPanel } from '../components/driver/DriverVehicleTelemetryPanel';
import { DriverFleetOverviewPanel } from '../components/driver/DriverFleetOverviewPanel';
import { KineticPageHeader } from '../components/kinetic/KineticPageHeader';

import { Radio, Navigation, Gauge, FileText, LayoutGrid, Volume2, Crosshair, AlertTriangle } from 'lucide-react';

export default function DriverPanelPage() {
  const { resources, refetch: refetchResources } = useResources();
  const { incidents } = useIncidents();
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [assignments, setAssignments] = useState<ResourceAssignment[]>([]);

  const [selectedResourceId, setSelectedResourceId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'mission' | 'controls' | 'logs' | 'fleet'>('mission');
  const [sirenActive, setSirenActive] = useState(false);

  const loadAssignments = useCallback(() => {
    fetchAssignments().then(setAssignments).catch(() => {});
  }, []);

  // Initial setup + Realtime assignment synchronization
  useEffect(() => {
    fetchHospitals().then(setHospitals).catch(() => {});
    loadAssignments();

    if (!isSupabaseConfigured) return;

    const channel = supabase
      .channel('driver-assignments-live')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'resource_assignments' }, () => {
        loadAssignments();
        refetchResources();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [loadAssignments, refetchResources]);

  useEffect(() => {
    if (resources.length > 0 && !selectedResourceId) {
      setSelectedResourceId(resources[0].id);
    }
  }, [resources, selectedResourceId]);

  const selectedResource = resources.find((r) => r.id === selectedResourceId) || resources[0] || null;
  const gps = useResponderGps(selectedResource?.id || null, refetchResources);

  // Find assignment for current selected resource
  const currentAssignment = assignments.find(
    (a) => a.resourceId === selectedResource?.id && a.assignmentStatus !== 'COMPLETED' && a.assignmentStatus !== 'CANCELLED'
  ) || null;

  // Find active incident linked to this assignment or fallback to highest priority incident
  const activeIncident: Incident | null = currentAssignment
    ? incidents.find((i) => i.id === currentAssignment.incidentId) || null
    : selectedResource?.status === 'ASSIGNED' || selectedResource?.status === 'BUSY'
    ? incidents[0] || null
    : null;

  // Find nearest hospital
  const nearestHospital = hospitals.length > 0 ? hospitals[0] : null;

  const handleResourceSelect = (res: Resource) => {
    setSelectedResourceId(res.id);
  };

  const handleStatusUpdated = () => {
    refetchResources();
  };

  return (
    <div className={`space-y-6 px-4 md:px-8 py-6 pb-16 animate-fade-in relative ${sirenActive ? 'ring-8 ring-red-600 ring-inset' : ''}`}>
      {/* Emergency Siren Visual Flashing Top Bar */}
      {sirenActive && (
        <div className="bg-red-600 text-white font-space font-extrabold text-xs uppercase px-4 py-2 rounded-lg flex items-center justify-between shadow-2xl animate-pulse">
          <div className="flex items-center gap-2">
            <Volume2 className="w-5 h-5 animate-spin" />
            <span>EMERGENCY SIREN & STROBE ACTIVE (10-33 PRIORITY CLEARANCE)</span>
          </div>
          <button
            onClick={() => setSirenActive(false)}
            className="px-3 py-1 bg-black text-white rounded hover:bg-white hover:text-black transition text-[11px]"
          >
            MUTE SIREN
          </button>
        </div>
      )}

      {/* Editorial Page Header */}
      <KineticPageHeader
        title="Responder Console"
        subtitle="Tactical mobile dispatch HUD, navigation guidance & field telemetry"
        marqueeText="TACTICAL RESPONDER DISPATCH HUD • REALTIME CONSOLE"
        icon={<Radio className="w-5 h-5 text-blue-400" />}
        actions={
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono px-3 py-1.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 font-medium flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              TELEMETRY ONLINE
            </span>
          </div>
        }
      />

      {/* Driver Unit Selector Carousel */}
      <DriverUnitSelector
        resources={resources}
        selectedResource={selectedResource}
        onSelectResource={handleResourceSelect}
      />

      {/* Live Device GPS Tracking Bar */}
      {selectedResource && (
        <div className="editorial-card p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <div className="flex items-center gap-2 font-mono text-xs">
              <Crosshair className={`w-4 h-4 ${gps.isTracking ? 'text-emerald-400 animate-pulse' : 'text-zinc-400'}`} />
              <span className="font-semibold uppercase tracking-wider text-white">
                Device GPS Telemetry — {selectedResource.resourceCode}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase border ${
                  gps.status === 'TRACKING'
                    ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'
                    : gps.status === 'PERMISSION_DENIED' || gps.status === 'ERROR' || gps.status === 'UNAVAILABLE'
                    ? 'bg-red-500/10 border-red-500/30 text-red-400'
                    : 'bg-white/[0.04] border-white/[0.1] text-zinc-400'
                }`}
              >
                {gps.status}
              </span>
            </div>
            <p className="font-mono text-[11px] text-zinc-400">
              {gps.latitude !== null && gps.longitude !== null
                ? `${gps.latitude.toFixed(5)}, ${gps.longitude.toFixed(5)} (±${gps.accuracyMeters ?? '?'}m)`
                : 'Awaiting device GPS fix'}
              {gps.lastSyncedAt ? ` · Last synced: ${new Date(gps.lastSyncedAt).toLocaleTimeString()}` : ''}
            </p>
            {gps.errorMessage && (
              <p className="font-mono text-[11px] text-red-400 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                <span>{gps.errorMessage}</span>
              </p>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={gps.isTracking ? gps.stopTracking : gps.startTracking}
              className={gps.isTracking ? 'editorial-btn-secondary px-4 py-2' : 'editorial-btn-primary px-4 py-2'}
            >
              {gps.isTracking ? 'Stop GPS' : 'Enable Live GPS'}
            </button>
            <button
              type="button"
              onClick={gps.syncNow}
              className="editorial-btn-secondary px-3.5 py-2"
              title="Force immediate GPS coordinate sync"
            >
              Sync Now
            </button>
          </div>
        </div>
      )}

      {selectedResource && (
        <>
          {/* Main Tab Navigation Header */}
          <div className="flex items-center gap-1.5 bg-[#141418] border border-white/[0.08] p-1.5 rounded-2xl font-mono text-[11px] overflow-x-auto">
            <button
              onClick={() => setActiveTab('mission')}
              className={`px-4 py-2 rounded-xl font-semibold uppercase tracking-wider transition flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'mission'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-zinc-400 hover:text-white hover:bg-white/[0.05]'
              }`}
            >
              <Navigation className="w-3.5 h-3.5" /> Mission HUD
            </button>

            <button
              onClick={() => setActiveTab('controls')}
              className={`px-4 py-2 rounded-xl font-semibold uppercase tracking-wider transition flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'controls'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-zinc-400 hover:text-white hover:bg-white/[0.05]'
              }`}
            >
              <Gauge className="w-3.5 h-3.5" /> Status &amp; Telemetry
            </button>

            <button
              onClick={() => setActiveTab('logs')}
              className={`px-4 py-2 rounded-xl font-semibold uppercase tracking-wider transition flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'logs'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-zinc-400 hover:text-white hover:bg-white/[0.05]'
              }`}
            >
              <FileText className="w-3.5 h-3.5" /> Field Logs
            </button>

            <button
              onClick={() => setActiveTab('fleet')}
              className={`px-4 py-2 rounded-xl font-semibold uppercase tracking-wider transition flex items-center gap-2 whitespace-nowrap ${
                activeTab === 'fleet'
                  ? 'bg-blue-600 text-white shadow'
                  : 'text-zinc-400 hover:text-white hover:bg-white/[0.05]'
              }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" /> All Units
            </button>
          </div>

          {/* TAB 1: MISSION HUD & ROUTE MAP */}
          {activeTab === 'mission' && (
            <div className="space-y-6">
              {/* Incident Dispatch Command Brief */}
              <DriverDispatchPanel
                resource={selectedResource}
                activeIncident={activeIncident}
                assignment={currentAssignment}
                onStatusUpdated={handleStatusUpdated}
                onAssignmentUpdated={loadAssignments}
              />

              {/* Navigation HUD Map */}
              <DriverNavigationHUD
                resource={selectedResource}
                incident={activeIncident}
                nearestHospital={nearestHospital}
              />
            </div>
          )}

          {/* TAB 2: STATUS & TELEMETRY */}
          {activeTab === 'controls' && (
            <div className="space-y-6">
              <DriverStatusControl
                resource={selectedResource}
                onStatusUpdated={handleStatusUpdated}
                sirenActive={sirenActive}
                onSirenToggle={setSirenActive}
              />

              <DriverVehicleTelemetryPanel resource={selectedResource} />
            </div>
          )}

          {/* TAB 3: FIELD LOGS & TRIAGE */}
          {activeTab === 'logs' && (
            <div className="space-y-6">
              <DriverFieldNotesPanel
                resource={selectedResource}
                incident={activeIncident}
              />
            </div>
          )}

          {/* TAB 4: ALL FLEET UNITS */}
          {activeTab === 'fleet' && (
            <DriverFleetOverviewPanel
              resources={resources}
              selectedResource={selectedResource}
              onSelectResource={handleResourceSelect}
            />
          )}
        </>
      )}
    </div>
  );
}
