const DEMO_MODE_STORAGE_KEY = 'resqai_demo_mode';

const listeners = new Set<(enabled: boolean) => void>();

/**
 * Determines whether Demo Mode is currently active.
 * Explicit environment or localStorage flag enables Demo Mode independently of Supabase configuration,
 * keeping mock demo data strictly separated from production Supabase records.
 */
export function isDemoModeEnabled(): boolean {
  if (import.meta.env.VITE_DEMO_MODE === 'true') return true;
  if (typeof window !== 'undefined' && window.localStorage) {
    return window.localStorage.getItem(DEMO_MODE_STORAGE_KEY) === 'true';
  }
  return false;
}

export function setDemoModeEnabled(enabled: boolean): void {
  if (typeof window !== 'undefined' && window.localStorage) {
    if (enabled) {
      window.localStorage.setItem(DEMO_MODE_STORAGE_KEY, 'true');
    } else {
      window.localStorage.removeItem(DEMO_MODE_STORAGE_KEY);
    }
  }
  listeners.forEach((cb) => cb(enabled));
}

export function subscribeDemoMode(callback: (enabled: boolean) => void): () => void {
  listeners.add(callback);
  callback(isDemoModeEnabled());
  return () => {
    listeners.delete(callback);
  };
}
