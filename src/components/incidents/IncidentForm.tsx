import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CreateIncidentInput, EmergencyType, InjuryLevel } from '../../types/incident';
import { reverseGeocode } from '../../services/geocoding';
import { isValidCoordinate } from '../../utils/coordinates';
import { AlertCircle, MapPin, Save, ArrowLeft, Crosshair, Search, Loader } from 'lucide-react';

interface Props {
  onSubmit: (input: CreateIncidentInput) => Promise<void>;
  loading?: boolean;
}

export const IncidentForm: React.FC<Props> = ({ onSubmit, loading = false }) => {
  const navigate = useNavigate();

  const [formData, setFormData] = useState<{
    title: string;
    emergencyType: EmergencyType;
    description: string;
    address: string;
    latitude: string;
    longitude: string;
    peopleAffected: number;
    injuryLevel: InjuryLevel;
  }>({
    title: '',
    emergencyType: 'ROAD_ACCIDENT',
    description: '',
    address: '',
    latitude: '',
    longitude: '',
    peopleAffected: 1,
    injuryLevel: 'MODERATE',
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [locating, setLocating] = useState(false);
  const [geocoding, setGeocoding] = useState(false);
  const [locationNotice, setLocationNotice] = useState<string | null>(null);

  const handleUseCurrentGps = () => {
    if (!navigator.geolocation) {
      setErrors((prev) => ({ ...prev, latitude: 'Browser geolocation is not supported on this device.' }));
      return;
    }

    setLocating(true);
    setLocationNotice(null);
    setErrors((prev) => {
      const next = { ...prev };
      delete next.latitude;
      delete next.longitude;
      return next;
    });

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = Number(pos.coords.latitude.toFixed(6));
        const lng = Number(pos.coords.longitude.toFixed(6));
        setFormData((prev) => ({
          ...prev,
          latitude: String(lat),
          longitude: String(lng),
        }));
        try {
          const resolvedAddress = await reverseGeocode({ latitude: lat, longitude: lng });
          setFormData((prev) => ({
            ...prev,
            address: prev.address.trim() ? prev.address : resolvedAddress,
          }));
        } catch {
          // Keep user address if reverse geocode fails
        }
        setLocationNotice(`GPS lock acquired (±${Math.round(pos.coords.accuracy)}m accuracy)`);
        setLocating(false);
      },
      (err) => {
        setLocating(false);
        const msg =
          err.code === err.PERMISSION_DENIED
            ? 'Location permission denied. Enter coordinates manually or use address lookup.'
            : 'Unable to acquire GPS fix. Enter coordinates manually or use address lookup.';
        setErrors((prev) => ({ ...prev, latitude: msg }));
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 10000 }
    );
  };

  const handleGeocodeAddress = async () => {
    const query = formData.address.trim();
    if (!query) {
      setErrors((prev) => ({ ...prev, address: 'Enter an address or landmark first to look up coordinates.' }));
      return;
    }

    setGeocoding(true);
    setLocationNotice(null);
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`;
      const res = await fetch(url, { headers: { 'User-Agent': 'ResQAI-Emergency/1.0' } });
      if (res.ok) {
        const results = await res.json();
        if (Array.isArray(results) && results.length > 0) {
          const lat = Number(parseFloat(results[0].lat).toFixed(6));
          const lng = Number(parseFloat(results[0].lon).toFixed(6));
          setFormData((prev) => ({
            ...prev,
            latitude: String(lat),
            longitude: String(lng),
          }));
          setLocationNotice(`Coordinates resolved from address (${results[0].display_name.split(',').slice(0, 2).join(',')})`);
        } else {
          setErrors((prev) => ({ ...prev, latitude: 'No matching coordinates found for this address. Enter manually or use GPS.' }));
        }
      } else {
        setErrors((prev) => ({ ...prev, latitude: 'Geocoding service unavailable. Enter coordinates manually.' }));
      }
    } catch {
      setErrors((prev) => ({ ...prev, latitude: 'Network error during address lookup. Enter coordinates manually.' }));
    } finally {
      setGeocoding(false);
    }
  };

  const validate = (): { valid: boolean; lat: number; lng: number } => {
    const errs: Record<string, string> = {};
    const lat = parseFloat(formData.latitude);
    const lng = parseFloat(formData.longitude);

    if (!formData.title.trim()) errs.title = 'Title is required';
    if (!formData.emergencyType) errs.emergencyType = 'Emergency type is required';
    if (!formData.description.trim()) errs.description = 'Description is required';
    if (!formData.address.trim()) errs.address = 'Location address is required';
    if (isNaN(formData.peopleAffected) || formData.peopleAffected < 0) {
      errs.peopleAffected = 'People affected must be 0 or greater';
    }
    if (!isValidCoordinate(lat, lng)) {
      errs.latitude = 'Valid actual latitude and longitude are required (use GPS or address lookup).';
      errs.longitude = 'Valid longitude (-180 to 180) is required.';
    }
    if (!formData.injuryLevel) errs.injuryLevel = 'Injury level is required';

    setErrors(errs);
    return { valid: Object.keys(errs).length === 0, lat, lng };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { valid, lat, lng } = validate();
    if (!valid) return;

    await onSubmit({
      title: formData.title.trim(),
      emergencyType: formData.emergencyType,
      description: formData.description.trim(),
      address: formData.address.trim(),
      latitude: lat,
      longitude: lng,
      peopleAffected: formData.peopleAffected,
      injuryLevel: formData.injuryLevel,
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
        <div>
          <h2 className="font-display text-lg font-extrabold uppercase text-white tracking-tight">
            Report New Emergency Incident
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Submit actual location and severity details directly into Supabase
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/incidents')}
          className="editorial-btn-secondary px-4 py-1.5 inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Cancel
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="md:col-span-2">
          <label className="block text-[11px] font-mono text-zinc-400 uppercase tracking-wider mb-1.5">
            Incident Title <span className="text-red-400">*</span>
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g. Multi-Vehicle Collision on Outer Ring Road"
            className="w-full editorial-input px-3.5 py-2.5 text-sm"
          />
          {errors.title && (
            <p className="text-xs text-red-400 mt-1 flex items-center gap-1 font-mono">
              <AlertCircle className="w-3 h-3" /> {errors.title}
            </p>
          )}
        </div>

        <div>
          <label className="block text-[11px] font-mono text-zinc-400 uppercase tracking-wider mb-1.5">
            Emergency Type <span className="text-red-400">*</span>
          </label>
          <select
            value={formData.emergencyType}
            onChange={(e) => setFormData({ ...formData, emergencyType: e.target.value as EmergencyType })}
            className="w-full editorial-input px-3.5 py-2.5 text-sm"
          >
            <option value="ROAD_ACCIDENT">Road Accident</option>
            <option value="FIRE">Fire</option>
            <option value="MEDICAL">Medical</option>
            <option value="FLOOD">Flood</option>
            <option value="BUILDING_COLLAPSE">Building Collapse</option>
            <option value="NATURAL_DISASTER">Natural Disaster</option>
            <option value="INDUSTRIAL_ACCIDENT">Industrial Accident</option>
            <option value="OTHER">Other</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-mono text-zinc-400 uppercase tracking-wider mb-1.5">
            Injury Severity Level <span className="text-red-400">*</span>
          </label>
          <select
            value={formData.injuryLevel}
            onChange={(e) => setFormData({ ...formData, injuryLevel: e.target.value as InjuryLevel })}
            className="w-full editorial-input px-3.5 py-2.5 text-sm"
          >
            <option value="CRITICAL">Critical Injuries (Life Threatening)</option>
            <option value="SEVERE">Severe Injuries</option>
            <option value="MODERATE">Moderate Injuries</option>
            <option value="MINOR">Minor Injuries</option>
            <option value="NONE">No Injuries Reported</option>
            <option value="UNKNOWN">Unknown</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] font-mono text-zinc-400 uppercase tracking-wider mb-1.5">
            People Affected <span className="text-red-400">*</span>
          </label>
          <input
            type="number"
            min={0}
            value={formData.peopleAffected}
            onChange={(e) => setFormData({ ...formData, peopleAffected: parseInt(e.target.value) || 0 })}
            className="w-full editorial-input px-3.5 py-2.5 text-sm font-mono"
          />
          {errors.peopleAffected && <p className="text-xs text-red-400 mt-1 font-mono">{errors.peopleAffected}</p>}
        </div>

        <div>
          <label className="block text-[11px] font-mono text-zinc-400 uppercase tracking-wider mb-1.5">
            Location Address <span className="text-red-400">*</span>
          </label>
          <div className="flex gap-2">
            <div className="relative flex-1">
              <MapPin className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder="Address / Landmark..."
                className="w-full editorial-input pl-9 pr-3.5 py-2.5 text-sm"
              />
            </div>
            <button
              type="button"
              onClick={handleGeocodeAddress}
              disabled={geocoding}
              className="editorial-btn-secondary px-3 py-2 inline-flex items-center gap-1.5 shrink-0"
              title="Resolve coordinates from address"
            >
              {geocoding ? <Loader className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
              <span className="hidden sm:inline">Lookup</span>
            </button>
          </div>
          {errors.address && <p className="text-xs text-red-400 mt-1 font-mono">{errors.address}</p>}
        </div>

        <div className="md:col-span-2 flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-xl bg-[#09090b] border border-white/[0.08]">
          <div className="space-y-0.5">
            <p className="font-mono text-[11px] uppercase tracking-wider text-zinc-300">
              Incident Coordinates
            </p>
            <p className="text-xs text-zinc-500">
              {locationNotice || 'Use device GPS, address lookup, or enter exact coordinates.'}
            </p>
          </div>
          <button
            type="button"
            onClick={handleUseCurrentGps}
            disabled={locating}
            className="editorial-btn-secondary px-4 py-2 inline-flex items-center gap-2"
          >
            {locating ? <Loader className="w-3.5 h-3.5 animate-spin" /> : <Crosshair className="w-3.5 h-3.5 text-emerald-400" />}
            {locating ? 'Acquiring GPS...' : 'Use My GPS Location'}
          </button>
        </div>

        <div>
          <label className="block text-[11px] font-mono text-zinc-400 uppercase tracking-wider mb-1.5">
            Latitude (-90 to 90) <span className="text-red-400">*</span>
          </label>
          <input
            type="number"
            step="0.000001"
            value={formData.latitude}
            onChange={(e) => setFormData({ ...formData, latitude: e.target.value })}
            placeholder="e.g. 12.971600"
            className="w-full editorial-input px-3.5 py-2.5 text-sm font-mono"
          />
          {errors.latitude && <p className="text-xs text-red-400 mt-1 font-mono">{errors.latitude}</p>}
        </div>

        <div>
          <label className="block text-[11px] font-mono text-zinc-400 uppercase tracking-wider mb-1.5">
            Longitude (-180 to 180) <span className="text-red-400">*</span>
          </label>
          <input
            type="number"
            step="0.000001"
            value={formData.longitude}
            onChange={(e) => setFormData({ ...formData, longitude: e.target.value })}
            placeholder="e.g. 77.594600"
            className="w-full editorial-input px-3.5 py-2.5 text-sm font-mono"
          />
          {errors.longitude && <p className="text-xs text-red-400 mt-1 font-mono">{errors.longitude}</p>}
        </div>

        <div className="md:col-span-2">
          <label className="block text-[11px] font-mono text-zinc-400 uppercase tracking-wider mb-1.5">
            Full Description <span className="text-red-400">*</span>
          </label>
          <textarea
            rows={3}
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Enter situation details, reported hazards, caller notes..."
            className="w-full editorial-input px-3.5 py-2.5 text-sm"
          />
          {errors.description && <p className="text-xs text-red-400 mt-1 font-mono">{errors.description}</p>}
        </div>
      </div>

      <div className="pt-4 border-t border-white/[0.08] flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={() => navigate('/incidents')}
          className="editorial-btn-secondary px-5 py-2.5"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={loading}
          className="editorial-btn-primary px-6 py-2.5 inline-flex items-center gap-2 disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {loading ? 'Submitting...' : 'Submit Emergency Report'}
        </button>
      </div>
    </form>
  );
};
