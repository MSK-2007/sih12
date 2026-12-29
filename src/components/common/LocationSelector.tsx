import { useState, useRef, useEffect } from 'react';
import { MapPin, ChevronDown, Check } from 'lucide-react';
import { useOperationalLocation } from '../../context/OperationalLocationContext';

export function LocationSelector() {
  const { location, setLocation, availableLocations } = useOperationalLocation();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-1.5 px-3 py-1.5 bg-[#141418] border border-white/[0.08] rounded-full hover:bg-[#1c1c22] hover:border-white/[0.18] transition group"
      >
        <MapPin className="w-3.5 h-3.5 text-blue-400" />
        <span className="font-mono text-[11px] font-medium text-zinc-200 uppercase tracking-wider max-w-[110px] truncate">
          {location.city}
        </span>
        <ChevronDown className={`w-3 h-3 text-zinc-400 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full mt-2 right-0 w-60 bg-[#141418] border border-white/[0.12] rounded-2xl shadow-2xl z-[100] overflow-hidden animate-scale-in">
          <div className="px-3.5 py-2.5 border-b border-white/[0.08]">
            <p className="font-mono text-[10px] text-zinc-500 uppercase tracking-[0.16em]">// OPERATIONAL SECTOR</p>
          </div>

          <div className="py-1.5 max-h-64 overflow-y-auto">
            {availableLocations.map((loc) => {
              const isActive = loc.label === location.label;
              return (
                <button
                  key={loc.label}
                  onClick={() => {
                    setLocation(loc);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2 text-left transition ${
                    isActive
                      ? 'bg-blue-500/10 text-white'
                      : 'hover:bg-white/[0.04] text-zinc-300 hover:text-white'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <MapPin className={`w-3.5 h-3.5 flex-shrink-0 ${isActive ? 'text-blue-400' : 'text-zinc-500'}`} />
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] font-semibold truncate">{loc.label}</p>
                      <p className="font-body text-[10px] text-zinc-500">{loc.state}</p>
                    </div>
                  </div>
                  {isActive && <Check className="w-3.5 h-3.5 text-blue-400 flex-shrink-0" />}
                </button>
              );
            })}
          </div>

          <div className="px-3.5 py-2 border-t border-white/[0.08] bg-[#111114]">
            <p className="font-body text-[10px] text-zinc-500 text-center">
              Scopes weather, alerts & environmental telemetry
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
