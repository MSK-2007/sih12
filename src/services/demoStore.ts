import { Incident, IncidentUpdate } from '../types/incident';
import { Resource } from '../types/resource';
import { Hospital } from '../types/hospital';
import { ResourceAssignment } from '../types/assignment';
import {
  INITIAL_INCIDENTS,
  INITIAL_RESOURCES,
  INITIAL_HOSPITALS,
  INITIAL_ASSIGNMENTS,
} from './mockData';
import { calculateHaversineDistance, estimateEtaMinutes } from './routingService';

export interface DemoStoreState {
  incidents: Incident[];
  resources: Resource[];
  hospitals: Hospital[];
  assignments: ResourceAssignment[];
  updates: IncidentUpdate[];
  incidentCounter: number;
}

function createInitialState(): DemoStoreState {
  return {
    incidents: INITIAL_INCIDENTS.map((i) => ({ ...i })),
    resources: INITIAL_RESOURCES.map((r) => ({ ...r, capability: [...r.capability] })),
    hospitals: INITIAL_HOSPITALS.map((h) => ({ ...h, emergencyCapability: [...h.emergencyCapability] })),
    assignments: INITIAL_ASSIGNMENTS.map((a) => ({ ...a })),
    updates: [
      {
        id: 'upd-demo-1',
        incidentId: 'i1000001-1111-1111-1111-111111111111',
        status: 'DISPATCHED',
        message: 'FIR-01 dispatched to Indiranagar commercial fire.',
        createdAt: new Date(Date.now() - 4 * 60000).toISOString(),
      },
      {
        id: 'upd-demo-2',
        incidentId: 'i1000002-1111-1111-1111-111111111111',
        status: 'IN_PROGRESS',
        message: 'AMB-01 on scene at Koramangala Sony Signal.',
        createdAt: new Date(Date.now() - 3 * 60000).toISOString(),
      },
    ],
    incidentCounter: 1013,
  };
}

let state: DemoStoreState = createInitialState();
const listeners = new Set<() => void>();

export function getDemoStore(): DemoStoreState {
  return state;
}

export function notifyDemoStore(): void {
  listeners.forEach((cb) => {
    try {
      cb();
    } catch {
      // ignore subscriber errors
    }
  });
}

export function subscribeDemoStore(callback: () => void): () => void {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

export function resetDemoStore(): DemoStoreState {
  state = createInitialState();
  notifyDemoStore();
  return state;
}

/**
 * Advances dispatched vehicles along their path toward assigned incidents
 * during simulation ticks, updating coordinates, distanceKm, and ETA.
 */
export function advanceDemoVehicleMovements(elapsedMinutesDelta: number = 0.25): void {
  let changed = false;
  const now = new Date().toISOString();

  for (const asgn of state.assignments) {
    if (asgn.assignmentStatus !== 'DISPATCHED' && asgn.assignmentStatus !== 'IN_PROGRESS') continue;
    const res = state.resources.find((r) => r.id === asgn.resourceId);
    const inc = state.incidents.find((i) => i.id === asgn.incidentId);
    if (!res || !inc) continue;

    const distKm = calculateHaversineDistance(res.latitude, res.longitude, inc.latitude, inc.longitude);
    if (distKm <= 0.08) {
      if (asgn.assignmentStatus === 'DISPATCHED') {
        asgn.assignmentStatus = 'IN_PROGRESS';
        asgn.estimatedResponseMinutes = 0;
        asgn.distanceKm = 0;
        asgn.updatedAt = now;
        res.status = 'BUSY';
        res.updatedAt = now;
        if (inc.status === 'DISPATCHED') {
          inc.status = 'IN_PROGRESS';
          inc.updatedAt = now;
        }
        changed = true;
      }
      continue;
    }

    // Emergency vehicle speed ~40 km/h => ~0.66 km/min
    const stepKm = Math.min(distKm, Math.max(0.05, 0.66 * elapsedMinutesDelta));
    const ratio = stepKm / distKm;

    res.latitude = Number((res.latitude + (inc.latitude - res.latitude) * ratio).toFixed(6));
    res.longitude = Number((res.longitude + (inc.longitude - res.longitude) * ratio).toFixed(6));
    res.updatedAt = now;

    const remainingKm = calculateHaversineDistance(res.latitude, res.longitude, inc.latitude, inc.longitude);
    asgn.distanceKm = remainingKm;
    asgn.estimatedResponseMinutes = remainingKm <= 0.08 ? 0 : estimateEtaMinutes(remainingKm, 40);
    asgn.updatedAt = now;
    changed = true;
  }

  if (changed) {
    notifyDemoStore();
  }
}
