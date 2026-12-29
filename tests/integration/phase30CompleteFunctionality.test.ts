import { describe, it, expect, vi, beforeEach } from 'vitest';

const mockState = vi.hoisted(() => ({
  isConfigured: false,
  user: { id: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa' },
  role: 'ADMIN',
  isActive: true,
}));

vi.mock('../../src/services/supabase', () => ({
  get isSupabaseConfigured() {
    return mockState.isConfigured;
  },
  supabase: {
    auth: {
      getUser: vi.fn(async () => ({ data: { user: mockState.user }, error: null })),
      getSession: vi.fn(async () => ({ data: { session: { user: mockState.user } }, error: null })),
    },
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          single: vi.fn(async () => ({
            data: { role: mockState.role, is_active: mockState.isActive },
            error: null,
          })),
        })),
      })),
    })),
    channel: vi.fn(() => ({
      on: vi.fn().mockReturnThis(),
      subscribe: vi.fn(() => ({})),
    })),
    removeChannel: vi.fn(),
  },
  markBackendLive: vi.fn(),
  markBackendOffline: vi.fn(),
}));

import { isValidCoordinate, formatCoordinatePair } from '../../src/utils/coordinates';
import { createIncident, getIncidents, updateIncident } from '../../src/services/incidents';
import { getResources, updateResourceLocation, updateResourceStatus } from '../../src/services/resources';
import { calculateHaversineDistance, estimateEtaMinutes, calculateRoute } from '../../src/services/routingService';
import { SIMULATION_SCENARIOS } from '../../src/simulation/SimulationPresets';
import { createNotification, getNotifications, markAsRead } from '../../src/services/notifications';

describe('Phase 30 — Complete Functionality & GIS/GPS/Simulation Verification', () => {
  beforeEach(() => {
    mockState.isConfigured = false;
    mockState.role = 'ADMIN';
  });

  describe('GIS Coordinate Validation & Integrity', () => {
    it('rejects null island (0,0), NaN, and out-of-range coordinates', () => {
      expect(isValidCoordinate(0, 0)).toBe(false);
      expect(isValidCoordinate(NaN, 77.59)).toBe(false);
      expect(isValidCoordinate(95, 77.59)).toBe(false);
      expect(isValidCoordinate(12.97, 185)).toBe(false);
      expect(formatCoordinatePair(0, 0)).toBe('Location unavailable');
    });

    it('accepts valid geographic coordinates and formats them cleanly', () => {
      expect(isValidCoordinate(12.9716, 77.5946)).toBe(true);
      expect(formatCoordinatePair(12.9716, 77.5946)).toContain('12.9716');
    });
  });

  describe('Emergency Lifecycle & GPS Location Updates', () => {
    it('creates an incident with actual coordinates, updates status, and updates responder GPS', async () => {
      const created = await createIncident({
        title: 'Phase 30 Highway Collision',
        emergencyType: 'ROAD_ACCIDENT',
        description: 'Multi-vehicle collision near Silk Board',
        address: 'Silk Board Junction, Bengaluru',
        latitude: 12.9177,
        longitude: 77.6238,
        peopleAffected: 4,
        injuryLevel: 'SEVERE',
      });

      expect(created.id).toBeTruthy();
      expect(created.incidentNumber).toMatch(/^INC-/);
      expect(created.latitude).toBe(12.9177);
      expect(created.longitude).toBe(77.6238);

      const list = await getIncidents();
      expect(list.some((i) => i.id === created.id)).toBe(true);

      const analysing = await updateIncident(created.id, { status: 'ANALYSING' });
      expect(analysing?.status).toBe('ANALYSING');

      const prioritized = await updateIncident(created.id, { status: 'PRIORITIZED' });
      expect(prioritized?.status).toBe('PRIORITIZED');

      const awaiting = await updateIncident(created.id, { status: 'AWAITING_DISPATCH' });
      expect(awaiting?.status).toBe('AWAITING_DISPATCH');

      const dispatched = await updateIncident(created.id, { status: 'DISPATCHED' });
      expect(dispatched?.status).toBe('DISPATCHED');

      const inProgress = await updateIncident(created.id, { status: 'IN_PROGRESS' });
      expect(inProgress?.status).toBe('IN_PROGRESS');

      const resolved = await updateIncident(created.id, { status: 'RESOLVED' });
      expect(resolved?.status).toBe('RESOLVED');

      const resources = await getResources();
      expect(resources.length).toBeGreaterThan(0);
      const targetRes = resources[0];

      const gpsUpdate = await updateResourceLocation(targetRes.id, 12.925, 77.615);
      expect(gpsUpdate).not.toBeNull();
      expect(gpsUpdate?.latitude).toBe(12.925);
      expect(gpsUpdate?.longitude).toBe(77.615);

      const statusRes = await updateResourceStatus(targetRes.id, 'AVAILABLE');
      expect(statusRes.success).toBe(true);
    });
  });

  describe('OSRM Routing & Distance/ETA Calculation', () => {
    it('computes Haversine distance, ETA, and route coordinates cleanly', async () => {
      const dist = calculateHaversineDistance(12.9716, 77.5946, 12.9177, 77.6238);
      expect(dist).toBeGreaterThan(5);
      expect(dist).toBeLessThan(10);

      const eta = estimateEtaMinutes(dist);
      expect(eta).toBeGreaterThanOrEqual(1);

      const route = await calculateRoute(12.9716, 77.5946, 12.9177, 77.6238);
      expect(route.distanceKm).toBeGreaterThan(0);
      expect(route.etaMinutes).toBeGreaterThan(0);
      expect(route.coordinates.length).toBeGreaterThan(1);
    });
  });

  describe('Simulation Presets & Notification Deduplication', () => {
    it('defines all 8 simulation scenarios cleanly', () => {
      expect(SIMULATION_SCENARIOS.length).toBe(8);
    });

    it('creates, deduplicates, and marks notifications as read', async () => {
      const dedupKey = `TEST_DEDUP_${Date.now()}`;
      const n1 = await createNotification({
        id: `n-${Date.now()}-1`,
        type: 'CRITICAL_INCIDENT',
        severity: 'CRITICAL',
        title: 'Test Alert',
        message: 'Critical emergency created',
        state: 'UNREAD',
        deduplicationKey: dedupKey,
        createdAt: new Date().toISOString(),
      });
      const n2 = await createNotification({
        id: `n-${Date.now()}-2`,
        type: 'CRITICAL_INCIDENT',
        severity: 'CRITICAL',
        title: 'Test Alert Duplicate',
        message: 'Should deduplicate',
        state: 'UNREAD',
        deduplicationKey: dedupKey,
        createdAt: new Date().toISOString(),
      });

      expect(n1.id).toBe(n2.id);
      await markAsRead(n1.id);
      const list = await getNotifications();
      const found = list.find((n) => n.id === n1.id);
      expect(found?.state).toBe('READ');
    });
  });
});
