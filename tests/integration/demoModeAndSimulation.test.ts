import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

vi.mock('../../src/services/authGuard', () => ({
  assertAuthorizedActor: vi.fn(async () => ({
    userId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
    role: 'ADMIN',
  })),
}));

import { setDemoModeEnabled, isDemoModeEnabled } from '../../src/config/demoMode';
import { resetDemoStore, getDemoStore, advanceDemoVehicleMovements } from '../../src/services/demoStore';
import { getIncidents, updateIncidentStatus } from '../../src/services/incidents';
import { getResources } from '../../src/services/resources';
import { fetchAssignments } from '../../src/services/assignments';
import { getDashboardMetrics, getResourceTypeSummary, getActiveResponses } from '../../src/services/controlCenter';
import { isValidCoordinate } from '../../src/utils/coordinates';
import {
  initializeSimulation,
  stepSimulation,
  stopSimulation,
  resetSimulation,
  setSimulationSpeed,
} from '../../src/services/simulation';

// Mock localStorage for Node Vitest environment
const storageMap = new Map<string, string>();
vi.stubGlobal('window', {
  localStorage: {
    getItem: (k: string) => storageMap.get(k) ?? null,
    setItem: (k: string, v: string) => {
      storageMap.set(k, v);
    },
    removeItem: (k: string) => {
      storageMap.delete(k);
    },
  },
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
});

describe('Demo Mode & Simulation Integration Validation', () => {
  beforeEach(() => {
    storageMap.clear();
    setDemoModeEnabled(true);
    resetDemoStore();
  });

  afterEach(() => {
    setDemoModeEnabled(false);
    storageMap.clear();
  });

  it('activates DEMO_MODE cleanly and disables cleanly', () => {
    expect(isDemoModeEnabled()).toBe(true);
    setDemoModeEnabled(false);
    expect(isDemoModeEnabled()).toBe(false);
  });

  it('provides exactly 12 active Bengaluru incidents with required priority distribution and valid coordinates', async () => {
    const incidents = await getIncidents();
    expect(incidents).toHaveLength(12);

    const critical = incidents.filter((i) => i.priorityLevel === 'CRITICAL');
    const high = incidents.filter((i) => i.priorityLevel === 'HIGH');
    const medium = incidents.filter((i) => i.priorityLevel === 'MEDIUM');
    const low = incidents.filter((i) => i.priorityLevel === 'LOW');

    expect(critical).toHaveLength(3);
    expect(high).toHaveLength(4);
    expect(medium).toHaveLength(3);
    expect(low).toHaveLength(2);

    const requiredLocations = [
      'Indiranagar',
      'Koramangala',
      'Whitefield',
      'Electronic City',
      'Jayanagar',
      'JP Nagar',
      'Marathahalli',
      'MG Road',
      'Hebbal',
      'Yelahanka',
      'BTM Layout',
      'Rajajinagar',
    ];

    for (const loc of requiredLocations) {
      expect(incidents.some((i) => i.address.includes(loc) || i.title.includes(loc))).toBe(true);
    }

    for (const inc of incidents) {
      expect(isValidCoordinate(inc.latitude, inc.longitude)).toBe(true);
    }
  });

  it('provides exactly 15 fleet vehicles (9 available, 4 dispatched/assigned, 2 maintenance/offline)', async () => {
    const resources = await getResources();
    expect(resources).toHaveLength(15);

    const available = resources.filter((r) => r.status === 'AVAILABLE');
    const assigned = resources.filter((r) => r.status === 'ASSIGNED');
    const offline = resources.filter((r) => r.status === 'OFFLINE');

    expect(available).toHaveLength(9);
    expect(assigned).toHaveLength(4);
    expect(offline).toHaveLength(2);
  });

  it('calculates all dashboard metrics dynamically from underlying demo records', async () => {
    const metrics = await getDashboardMetrics();
    const summaries = await getResourceTypeSummary();
    const activeResponses = await getActiveResponses();

    expect(metrics.activeIncidentsCount).toBe(12);
    expect(metrics.criticalIncidentsCount).toBe(3);
    expect(metrics.highIncidentsCount).toBe(4);
    expect(metrics.totalFleetCount).toBe(15);
    expect(metrics.availableResourcesCount).toBe(9);
    expect(metrics.activeResponsesCount).toBe(4);
    expect(metrics.averageEtaMinutes).toBeCloseTo(4.8, 1);

    const totalBySummary = summaries.reduce((acc, s) => acc + s.total, 0);
    expect(totalBySummary).toBe(15);
    expect(activeResponses).toHaveLength(4);
  });

  it('updates metrics immediately when an incident is resolved and restores state on reset', async () => {
    const store = getDemoStore();
    const target = store.incidents.find((i) => i.incidentNumber === 'INC-2026-1002')!;
    expect(target.status).toBe('IN_PROGRESS');

    const resolveResult = await updateIncidentStatus(target.id, 'RESOLVED', 'Resolved on scene');
    expect(resolveResult.success).toBe(true);
    const updatedMetrics = await getDashboardMetrics();
    expect(updatedMetrics.activeIncidentsCount).toBe(11);

    resetDemoStore();
    const restoredMetrics = await getDashboardMetrics();
    expect(restoredMetrics.activeIncidentsCount).toBe(12);
    expect((await fetchAssignments())).toHaveLength(4);
  });

  it('supports Simulation step, speed (1x/2x/5x/10x), vehicle movement, stop, and reset', async () => {
    const run = await initializeSimulation('scenario-1-single-emergency', 'STEP');
    expect(run.status).toBe('IDLE');

    for (const spd of [1, 2, 5, 10]) {
      setSimulationSpeed(spd);
      expect(run.speedMultiplier).toBe(spd);
    }

    const beforeRes = (await getResources()).find((r) => r.resourceCode === 'FIR-01')!;
    const beforeLat = beforeRes.latitude;

    advanceDemoVehicleMovements(1);
    const afterRes = (await getResources()).find((r) => r.resourceCode === 'FIR-01')!;
    expect(afterRes.latitude).not.toBe(beforeLat);

    await stepSimulation();
    stopSimulation();
    await resetSimulation();

    const restoredIncidents = await getIncidents();
    expect(restoredIncidents).toHaveLength(12);
  });
});
