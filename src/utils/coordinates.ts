/**
 * Validates that latitude and longitude are finite geographic coordinates
 * and not the (0, 0) null-island sentinel.
 */
export function isValidCoordinate(lat: unknown, lng: unknown): boolean {
  if (typeof lat !== 'number' || typeof lng !== 'number') return false;
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return false;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return false;
  if (lat === 0 && lng === 0) return false;
  return true;
}

/**
 * Formats coordinates for display or returns a clear unavailable label.
 */
export function formatCoordinatePair(lat: unknown, lng: unknown): string {
  if (!isValidCoordinate(lat, lng)) return 'Location unavailable';
  return `${(lat as number).toFixed(4)}° N, ${(lng as number).toFixed(4)}° E`;
}
