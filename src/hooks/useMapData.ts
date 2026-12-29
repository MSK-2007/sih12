import { useState, useEffect, useCallback, useRef } from 'react';
import { Incident } from '../types/incident';
import { Resource } from '../types/resource';
import { Hospital } from '../types/hospital';
import { getIncidents } from '../services/incidents';
import { getResources } from '../services/resources';
import { getHospitals } from '../services/hospitals';
import { supabase, isSupabaseConfigured } from '../services/supabase';
import { subscribeDemoStore } from '../services/demoStore';
import { subscribeDemoMode } from '../config/demoMode';

export type RealtimeChannelState = 'CONNECTING' | 'SUBSCRIBED' | 'DISCONNECTED';

export function useMapData() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [hospitals, setHospitals] = useState<Hospital[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [realtimeStatus, setRealtimeStatus] = useState<RealtimeChannelState>(
    isSupabaseConfigured ? 'CONNECTING' : 'DISCONNECTED'
  );

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wasDisconnectedRef = useRef<boolean>(false);

  const fetchAllMapData = useCallback(async () => {
    setError(null);
    try {
      const [incData, resData, hospData] = await Promise.all([
        getIncidents(),
        getResources(),
        getHospitals(),
      ]);
      setIncidents(incData);
      setResources(resData);
      setHospitals(hospData);
    } catch (err: any) {
      setError(err?.message || 'Failed to fetch map spatial dataset');
    } finally {
      setLoading(false);
    }
  }, []);

  const scheduleRefetch = useCallback(
    (target: 'incidents' | 'resources' | 'hospitals' | 'all') => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        if (target === 'incidents') {
          getIncidents().then(setIncidents).catch(() => {});
        } else if (target === 'resources') {
          getResources().then(setResources).catch(() => {});
        } else if (target === 'hospitals') {
          getHospitals().then(setHospitals).catch(() => {});
        } else {
          void fetchAllMapData();
        }
      }, 200);
    },
    [fetchAllMapData]
  );

  useEffect(() => {
    void fetchAllMapData();
  }, [fetchAllMapData]);

  // Consolidated Realtime + Demo Store subscriptions
  useEffect(() => {
    const unsubDemoStore = subscribeDemoStore(() => {
      scheduleRefetch('all');
    });
    const unsubDemoMode = subscribeDemoMode(() => {
      void fetchAllMapData();
    });

    if (!isSupabaseConfigured) {
      return () => {
        unsubDemoStore();
        unsubDemoMode();
      };
    }

    const channel = supabase
      .channel('map_spatial_realtime')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'incidents' }, () => {
        scheduleRefetch('incidents');
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'resources' }, () => {
        scheduleRefetch('resources');
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'resource_assignments' }, () => {
        scheduleRefetch('all');
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'hospitals' }, () => {
        scheduleRefetch('hospitals');
      })
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          setRealtimeStatus('SUBSCRIBED');
          if (wasDisconnectedRef.current) {
            wasDisconnectedRef.current = false;
            void fetchAllMapData();
          }
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          wasDisconnectedRef.current = true;
          setRealtimeStatus('DISCONNECTED');
        }
      });

    const handleOnline = () => {
      void fetchAllMapData();
    };
    window.addEventListener('online', handleOnline);

    return () => {
      unsubDemoStore();
      unsubDemoMode();
      if (debounceRef.current) clearTimeout(debounceRef.current);
      window.removeEventListener('online', handleOnline);
      supabase.removeChannel(channel);
    };
  }, [fetchAllMapData, scheduleRefetch]);

  return {
    incidents,
    resources,
    hospitals,
    loading,
    error,
    realtimeStatus,
    refetch: fetchAllMapData,
  };
}
