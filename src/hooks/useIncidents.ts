import { useState, useEffect, useCallback, useRef } from 'react';
import { Incident, IncidentFilters } from '../types/incident';
import { getIncidents } from '../services/incidents';
import { supabase, isSupabaseConfigured } from '../services/supabase';
import { subscribeDemoStore } from '../services/demoStore';
import { subscribeDemoMode } from '../config/demoMode';

export function useIncidents(initialFilters?: IncidentFilters) {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [filters, setFilters] = useState<IncidentFilters>(initialFilters || {
    searchQuery: '',
    emergencyType: 'ALL',
    priorityLevel: 'ALL',
    status: 'ALL',
    injuryLevel: 'ALL',
    sortBy: 'priority_score',
    sortOrder: 'desc',
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wasDisconnectedRef = useRef<boolean>(false);

  const fetchList = useCallback(async () => {
    setError(null);
    try {
      const data = await getIncidents(filters);
      setIncidents(data);
    } catch (err: any) {
      setError(err?.message || 'Failed to fetch incidents');
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    setLoading(true);
    void fetchList();
  }, [fetchList]);

  // Supabase Realtime + Demo Store Subscriptions
  useEffect(() => {
    const unsubDemoStore = subscribeDemoStore(() => {
      void fetchList();
    });
    const unsubDemoMode = subscribeDemoMode(() => {
      void fetchList();
    });

    if (!isSupabaseConfigured) {
      return () => {
        unsubDemoStore();
        unsubDemoMode();
      };
    }

    const triggerDebouncedFetch = () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        void fetchList();
      }, 200);
    };

    const channel = supabase
      .channel('realtime_incidents_changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'incidents' },
        triggerDebouncedFetch
      )
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'resource_assignments' },
        triggerDebouncedFetch
      )
      .subscribe((status) => {
        if (status === 'SUBSCRIBED') {
          if (wasDisconnectedRef.current) {
            wasDisconnectedRef.current = false;
            void fetchList();
          }
        } else if (status === 'CHANNEL_ERROR' || status === 'TIMED_OUT' || status === 'CLOSED') {
          wasDisconnectedRef.current = true;
        }
      });

    const handleOnline = () => void fetchList();
    window.addEventListener('online', handleOnline);

    return () => {
      unsubDemoStore();
      unsubDemoMode();
      if (debounceRef.current) clearTimeout(debounceRef.current);
      window.removeEventListener('online', handleOnline);
      supabase.removeChannel(channel);
    };
  }, [fetchList]);

  const updateFilters = (newFilters: Partial<IncidentFilters>) => {
    setFilters((prev) => ({ ...prev, ...newFilters }));
  };

  return {
    incidents,
    filters,
    loading,
    error,
    refetch: fetchList,
    updateFilters,
  };
}
