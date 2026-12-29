import { useState, useEffect, useRef, useCallback } from 'react';
import { updateResourceLocation } from '../services/resources';
import { calculateHaversineDistance } from '../services/routingService';
import { isValidCoordinate } from '../utils/coordinates';

export type GpsTrackingStatus = 'IDLE' | 'REQUESTING' | 'TRACKING' | 'PERMISSION_DENIED' | 'UNAVAILABLE' | 'ERROR';

export interface ResponderGpsState {
  status: GpsTrackingStatus;
  latitude: number | null;
  longitude: number | null;
  accuracyMeters: number | null;
  lastSyncedAt: string | null;
  errorMessage: string | null;
  isTracking: boolean;
  startTracking: () => void;
  stopTracking: () => void;
  syncNow: () => void;
}

const MIN_UPDATE_INTERVAL_MS = 8000;
const MIN_MOVEMENT_KM = 0.02; // 20 meters

export function useResponderGps(
  resourceId: string | null,
  onLocationPersisted?: () => void
): ResponderGpsState {
  const [status, setStatus] = useState<GpsTrackingStatus>('IDLE');
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [accuracyMeters, setAccuracyMeters] = useState<number | null>(null);
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isTracking, setIsTracking] = useState<boolean>(false);

  const watchIdRef = useRef<number | null>(null);
  const lastPersistedRef = useRef<{ lat: number; lng: number; ts: number } | null>(null);
  const isMountedRef = useRef<boolean>(true);

  const persistCoords = useCallback(
    async (lat: number, lng: number, force: boolean = false) => {
      if (!resourceId || !isValidCoordinate(lat, lng)) return;

      const now = Date.now();
      const prev = lastPersistedRef.current;

      if (!force && prev) {
        const elapsed = now - prev.ts;
        const movedKm = calculateHaversineDistance(prev.lat, prev.lng, lat, lng);
        if (elapsed < MIN_UPDATE_INTERVAL_MS && movedKm < MIN_MOVEMENT_KM) {
          return;
        }
      }

      try {
        const updatedResource = await updateResourceLocation(resourceId, lat, lng);
        if (!isMountedRef.current) return;
        if (updatedResource) {
          lastPersistedRef.current = { lat, lng, ts: now };
          setLastSyncedAt(new Date(now).toISOString());
          setErrorMessage(null);
          if (onLocationPersisted) onLocationPersisted();
        } else {
          setErrorMessage('Failed to save GPS coordinates');
        }
      } catch (err: any) {
        if (!isMountedRef.current) return;
        setErrorMessage(err?.message || 'Network error saving GPS coordinates');
      }
    },
    [resourceId, onLocationPersisted]
  );

  const stopTracking = useCallback(() => {
    if (watchIdRef.current !== null && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsTracking(false);
    setStatus('IDLE');
  }, []);

  const handlePosition = useCallback(
    (pos: GeolocationPosition, forcePersist: boolean = false) => {
      if (!isMountedRef.current) return;
      const lat = Number(pos.coords.latitude.toFixed(6));
      const lng = Number(pos.coords.longitude.toFixed(6));

      if (!isValidCoordinate(lat, lng)) {
        setStatus('ERROR');
        setErrorMessage('Device reported invalid GPS coordinates.');
        return;
      }

      setLatitude(lat);
      setLongitude(lng);
      setAccuracyMeters(Math.round(pos.coords.accuracy));
      setStatus('TRACKING');
      setErrorMessage(null);
      void persistCoords(lat, lng, forcePersist);
    },
    [persistCoords]
  );

  const handlePositionError = useCallback((err: GeolocationPositionError) => {
    if (!isMountedRef.current) return;
    if (err.code === err.PERMISSION_DENIED) {
      setStatus('PERMISSION_DENIED');
      setErrorMessage('Location permission denied. Enable GPS access in browser settings.');
      setIsTracking(false);
    } else if (err.code === err.POSITION_UNAVAILABLE) {
      setStatus('UNAVAILABLE');
      setErrorMessage('GPS signal unavailable on this device.');
    } else if (err.code === err.TIMEOUT) {
      setStatus('ERROR');
      setErrorMessage('GPS fix timed out. Retrying...');
    } else {
      setStatus('ERROR');
      setErrorMessage(err.message || 'Unknown GPS error.');
    }
  }, []);

  const startTracking = useCallback(() => {
    if (!resourceId) {
      setErrorMessage('Select a fleet unit before enabling GPS tracking.');
      return;
    }
    if (!navigator.geolocation) {
      setStatus('UNAVAILABLE');
      setErrorMessage('Geolocation API is not supported on this browser/device.');
      return;
    }

    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }

    setStatus('REQUESTING');
    setErrorMessage(null);
    setIsTracking(true);

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => handlePosition(pos, false),
      handlePositionError,
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 5000,
      }
    );
  }, [resourceId, handlePosition, handlePositionError]);

  const syncNow = useCallback(() => {
    if (!resourceId || !navigator.geolocation) return;
    setStatus('REQUESTING');
    navigator.geolocation.getCurrentPosition(
      (pos) => handlePosition(pos, true),
      handlePositionError,
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
    );
  }, [resourceId, handlePosition, handlePositionError]);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (watchIdRef.current !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  return {
    status,
    latitude,
    longitude,
    accuracyMeters,
    lastSyncedAt,
    errorMessage,
    isTracking,
    startTracking,
    stopTracking,
    syncNow,
  };
}
