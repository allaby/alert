import { useState } from 'react';
import {
  Check,
  Compass,
  Copy,
  Crosshair,
  MapPin,
  Plus,
  Satellite,
  Trash2,
} from 'lucide-react';
import { PIN_CATEGORIES } from '../data/emergencyConfig';
import type {
  ConnectionMode,
  GeoPosition,
  RegionConfig,
  SecondaryPin,
  ServiceId,
  TriageState,
} from '../types/emergency';
import { buildCompactSatellitePayload, formatCoords } from '../utils/alertPayload';

interface MapSatelliteViewProps {
  region: RegionConfig;
  selectedService: ServiceId;
  position: GeoPosition;
  secondaryPins: SecondaryPin[];
  connectionMode: ConnectionMode;
  triage: TriageState;
  locating: boolean;
  onRefreshLocation: () => void;
  onUpdateAddressLabel: (label: string) => void;
  onAddSecondaryPin: (pin: Omit<SecondaryPin, 'id' | 'createdAt'>) => void;
  onRemoveSecondaryPin: (id: string) => void;
  onToggleConnectionMode: (mode: ConnectionMode) => void;
}

export function MapSatelliteView({
  region,
  selectedService,
  position,
  secondaryPins,
  connectionMode,
  triage,
  locating,
  onRefreshLocation,
  onUpdateAddressLabel,
  onAddSecondaryPin,
  onRemoveSecondaryPin,
  onToggleConnectionMode,
}: MapSatelliteViewProps) {
  const [pinCategory, setPinCategory] = useState<SecondaryPin['category']>('victim');
  const [pinNote, setPinNote] = useState('');
  const [copiedCoords, setCopiedCoords] = useState(false);
  const [satAngle, setSatAngle] = useState(14);
  const [satSentAt, setSatSentAt] = useState<string | null>(null);

  // Align within ±10 degrees to lock onto the simulated overhead relay satellite
  const satTargetAngle = 0;
  const satOffset = Math.abs(satAngle - satTargetAngle);
  const satLocked = satOffset <= 10;

  const compactPacket = buildCompactSatellitePayload({
    serviceLabel: region.services[selectedService].shortLabel,
    position,
    secondaryPins,
    triage,
    silent: false,
  });

  const handleMapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const normX = ((e.clientX - rect.left) / rect.width) * 2 - 1; // -1 to 1
    const normY = ((e.clientY - rect.top) / rect.height) * 2 - 1; // -1 to 1

    // Map spans ~600m radius around current GPS position
    const dLat = -normY * 0.0045;
    const dLng = normX * 0.006;

    const meta = PIN_CATEGORIES.find((c) => c.id === pinCategory) || PIN_CATEGORIES[0];

    onAddSecondaryPin({
      label: meta.label,
      note: pinNote.trim(),
      category: pinCategory,
      mapX: normX,
      mapY: normY,
      lat: position.lat + dLat,
      lng: position.lng + dLng,
    });
    setPinNote('');
  };

  const distanceMetersFromPrimary = (lat: number, lng: number) => {
    const R = 6371000;
    const dLat = ((lat - position.lat) * Math.PI) / 180;
    const dLng = ((lng - position.lng) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((position.lat * Math.PI) / 180) *
        Math.cos((lat * Math.PI) / 180) *
        Math.sin(dLng / 2) ** 2;
    return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
  };

  const handleCopyCoords = async () => {
    try {
      await navigator.clipboard.writeText(formatCoords(position.lat, position.lng));
      setCopiedCoords(true);
      window.setTimeout(() => setCopiedCoords(false), 1800);
    } catch {
      setCopiedCoords(false);
    }
  };

  const handleSendSatelliteTest = () => {
    const time = new Date().toLocaleTimeString('fr-FR', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    setSatSentAt(time);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Interactive Offline-Ready Dual-Pin Map */}
        <section
          className="lg:col-span-7 rounded-[2rem] overflow-hidden flex flex-col"
          style={{ backgroundColor: 'var(--m3-surface-container-low)' }}
        >
          <div className="px-5 py-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-lg sm:text-xl font-bold tracking-tight">
                Double repère GPS
              </h1>
              <p className="text-xs mt-0.5" style={{ color: 'var(--m3-on-surface-variant)' }}>
                Touche la carte pour placer un repère secondaire (victime, accident ou portail d’accès)
              </p>
            </div>
            <button
              type="button"
              onClick={onRefreshLocation}
              disabled={locating}
              className="m3-spring min-h-[42px] px-4 rounded-2xl text-xs font-bold flex items-center gap-2 cursor-pointer disabled:opacity-50 whitespace-nowrap"
              style={{
                backgroundColor: 'var(--m3-surface-container-highest)',
                color: 'var(--m3-on-surface)',
              }}
            >
              <Crosshair className={`w-4 h-4 ${locating ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>{locating ? 'Localisation…' : 'Recentrer GPS'}</span>
            </button>
          </div>

          {/* Interactive Vector Map Surface (works offline / zero API key failure) */}
          <div
            onClick={handleMapClick}
            role="application"
            aria-label="Carte interactive de dépôt de repères secondaires"
            className="relative w-full aspect-[4/3] sm:aspect-[16/10] cursor-crosshair overflow-hidden select-none"
            style={{
              backgroundColor: 'var(--m3-surface-container-high)',
            }}
          >
            {/* Architectural Cartographic Grid & Stylized Street Network */}
            <svg
              viewBox="0 0 800 500"
              className="absolute inset-0 w-full h-full pointer-events-none"
              preserveAspectRatio="xMidYMid slice"
              aria-hidden="true"
            >
              {/* Soft tonal land blocks */}
              <rect width="800" height="500" fill="var(--m3-surface-container)" />
              <rect x="35" y="40" width="160" height="120" rx="18" fill="var(--m3-surface-container-high)" />
              <rect x="230" y="30" width="190" height="135" rx="18" fill="var(--m3-surface-container-high)" />
              <rect x="460" y="45" width="150" height="145" rx="18" fill="var(--m3-surface-container-high)" />
              <rect x="640" y="35" width="130" height="150" rx="18" fill="var(--m3-surface-container-high)" />
              <rect x="40" y="210" width="175" height="130" rx="18" fill="var(--m3-surface-container-high)" />
              <rect x="250" y="200" width="165" height="115" rx="18" fill="var(--m3-mental-container)" opacity="0.32" />
              <rect x="455" y="220" width="175" height="120" rx="18" fill="var(--m3-surface-container-high)" />
              <rect x="660" y="215" width="115" height="145" rx="18" fill="var(--m3-surface-container-high)" />
              <rect x="45" y="370" width="210" height="100" rx="18" fill="var(--m3-surface-container-high)" />
              <rect x="290" y="355" width="245" height="115" rx="18" fill="var(--m3-surface-container-high)" />
              <rect x="570" y="385" width="200" height="90" rx="18" fill="var(--m3-surface-container-high)" />

              {/* Primary road corridors */}
              <path d="M 0 185 Q 240 175 430 190 T 800 200" fill="none" stroke="var(--m3-surface-container-lowest)" strokeWidth="18" strokeLinecap="round" />
              <path d="M 215 0 L 222 500" fill="none" stroke="var(--m3-surface-container-lowest)" strokeWidth="14" />
              <path d="M 438 0 Q 430 240 442 500" fill="none" stroke="var(--m3-surface-container-lowest)" strokeWidth="16" />
              <path d="M 632 0 L 642 500" fill="none" stroke="var(--m3-surface-container-lowest)" strokeWidth="12" />
              <path d="M 0 350 Q 320 330 550 365 T 800 370" fill="none" stroke="var(--m3-surface-container-lowest)" strokeWidth="14" />

              {/* Precision distance rings centered on primary pin (400, 250) */}
              <circle cx="400" cy="250" r="56" fill="var(--m3-police)" fillOpacity="0.09" stroke="var(--m3-police)" strokeOpacity="0.4" strokeWidth="1.5" strokeDasharray="5 5" />
              <circle cx="400" cy="250" r="140" fill="none" stroke="var(--m3-outline)" strokeOpacity="0.28" strokeWidth="1" strokeDasharray="4 6" />
              <circle cx="400" cy="250" r="225" fill="none" stroke="var(--m3-outline)" strokeOpacity="0.2" strokeWidth="1" strokeDasharray="4 6" />
              <text x="400" y="102" textAnchor="middle" fill="var(--m3-on-surface-variant)" fontSize="11" fontFamily="JetBrains Mono, monospace">
                250 m
              </text>
              <text x="400" y="185" textAnchor="middle" fill="var(--m3-on-surface-variant)" fontSize="11" fontFamily="JetBrains Mono, monospace">
                100 m
              </text>
              <text x="748" y="34" textAnchor="end" fill="var(--m3-on-surface-variant)" fontSize="11" fontWeight="600" fontFamily="JetBrains Mono, monospace">
                N ↑
              </text>
            </svg>

            {/* Primary Pin (User GPS Position) */}
            <div
              className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
              style={{ zIndex: 10 }}
            >
              <div
                className="relative w-10 h-10 rounded-full flex items-center justify-center shadow-lg border-[3px]"
                style={{
                  backgroundColor: 'var(--m3-police)',
                  color: '#FFFFFF',
                  borderColor: 'var(--m3-surface-container-lowest)',
                }}
              >
                <div
                  className="absolute inset-0 rounded-full animate-expressive-ring"
                  style={{ backgroundColor: 'var(--m3-police)' }}
                />
                <span className="relative text-[11px] font-mono font-bold">1</span>
              </div>
              <div
                className="mt-1 px-2 py-0.5 rounded-lg text-[10px] font-bold whitespace-nowrap shadow-sm"
                style={{
                  backgroundColor: 'var(--m3-surface-container-lowest)',
                  color: 'var(--m3-on-surface)',
                }}
              >
                Ma position
              </div>
            </div>

            {/* Secondary Dropped Pins */}
            {secondaryPins.map((pin, idx) => {
              const leftPct = ((pin.mapX + 1) / 2) * 100;
              const topPct = ((pin.mapY + 1) / 2) * 100;
              return (
                <div
                  key={pin.id}
                  onClick={(e) => e.stopPropagation()}
                  className="absolute -translate-x-1/2 -translate-y-full flex flex-col items-center"
                  style={{ left: `${leftPct}%`, top: `${topPct}%`, zIndex: 20 }}
                >
                  <div
                    className="px-2 py-0.5 mb-1 rounded-lg text-[10px] font-bold whitespace-nowrap shadow-sm"
                    style={{
                      backgroundColor: 'var(--m3-surface-container-lowest)',
                      color: 'var(--m3-on-surface)',
                    }}
                  >
                    {pin.label}
                  </div>
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center font-mono text-xs font-bold shadow-md border-2"
                    style={{
                      backgroundColor: 'var(--m3-primary)',
                      color: 'var(--m3-on-primary)',
                      borderColor: 'var(--m3-surface-container-lowest)',
                    }}
                  >
                    {idx + 2}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Pin Category Selector & Note Input */}
          <div className="p-4 sm:p-5 space-y-3 border-t border-[var(--m3-outline-variant)]/50">
            <div className="flex flex-wrap gap-1.5">
              {PIN_CATEGORIES.map((cat) => {
                const active = pinCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setPinCategory(cat.id)}
                    className="m3-spring min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer border"
                    style={
                      active
                        ? {
                            backgroundColor: 'var(--m3-primary-container)',
                            color: 'var(--m3-on-primary-container)',
                            borderColor: 'transparent',
                          }
                        : {
                            backgroundColor: 'var(--m3-surface-container-lowest)',
                            color: 'var(--m3-on-surface-variant)',
                            borderColor: 'var(--m3-outline-variant)',
                          }
                    }
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                type="text"
                value={pinNote}
                onChange={(e) => setPinNote(e.target.value)}
                placeholder="Note pour le prochain repère (ex : voiture bleue sur le bas-côté)"
                className="flex-1 min-h-[44px] px-4 rounded-xl text-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--m3-primary)]"
                style={{
                  backgroundColor: 'var(--m3-surface-container-lowest)',
                  color: 'var(--m3-on-surface)',
                }}
              />
              <button
                type="button"
                onClick={() => {
                  const meta = PIN_CATEGORIES.find((c) => c.id === pinCategory) || PIN_CATEGORIES[0];
                  onAddSecondaryPin({
                    label: meta.label,
                    note: pinNote.trim(),
                    category: pinCategory,
                    mapX: 0.28,
                    mapY: -0.22,
                    lat: position.lat + 0.001,
                    lng: position.lng + 0.0017,
                  });
                  setPinNote('');
                }}
                className="m3-spring min-h-[44px] px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                style={{
                  backgroundColor: 'var(--m3-surface-container-highest)',
                  color: 'var(--m3-on-surface)',
                }}
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Ajouter repère</span>
              </button>
            </div>
          </div>
        </section>

        {/* Right: Coordinates, Dropped Pins List & Off-Grid Satellite Relay */}
        <aside className="lg:col-span-5 space-y-4">
          {/* Primary GPS Readout */}
          <div
            className="rounded-[2rem] p-5 space-y-3"
            style={{ backgroundColor: 'var(--m3-surface-container-low)' }}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-bold">Repère principal</h2>
                <div className="font-mono text-sm font-semibold tabular-nums mt-1">
                  {formatCoords(position.lat, position.lng)}
                </div>
                <div className="text-xs mt-0.5 tabular-nums" style={{ color: 'var(--m3-on-surface-variant)' }}>
                  Précision ±{Math.round(position.accuracyMeters)} m · Mise à jour {position.updatedAt}
                </div>
              </div>
              <button
                type="button"
                onClick={handleCopyCoords}
                className="m3-spring min-h-[40px] px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer shrink-0"
                style={{
                  backgroundColor: 'var(--m3-surface-container-highest)',
                  color: 'var(--m3-on-surface)',
                }}
              >
                {copiedCoords ? (
                  <>
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copié</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Copier</span>
                  </>
                )}
              </button>
            </div>

            <div className="space-y-1.5 pt-2 border-t border-[var(--m3-outline-variant)]/50">
              <label
                htmlFor="manual-address"
                className="block text-xs font-medium"
                style={{ color: 'var(--m3-on-surface-variant)' }}
              >
                Adresse ou point de repère visible
              </label>
              <input
                id="manual-address"
                type="text"
                value={position.addressLabel}
                onChange={(e) => onUpdateAddressLabel(e.target.value)}
                placeholder="Ex : Place de l’Étoile Rouge, carrefour Zongo, RNIE 1…"
                className="w-full min-h-[44px] px-3.5 rounded-xl text-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--m3-primary)]"
                style={{
                  backgroundColor: 'var(--m3-surface-container-lowest)',
                  color: 'var(--m3-on-surface)',
                }}
              />
            </div>

            {/* Active Secondary Pins */}
            {secondaryPins.length > 0 && (
              <div className="pt-3 border-t border-[var(--m3-outline-variant)]/50 space-y-2">
                <div className="text-xs font-semibold" style={{ color: 'var(--m3-on-surface-variant)' }}>
                  Repères secondaires transmis ({secondaryPins.length})
                </div>
                {secondaryPins.map((pin, idx) => (
                  <div
                    key={pin.id}
                    className="flex items-start justify-between gap-2 p-3 rounded-2xl"
                    style={{ backgroundColor: 'var(--m3-surface-container-lowest)' }}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 text-xs font-bold">
                        <MapPin className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--m3-primary)' }} aria-hidden="true" />
                        <span>
                          {idx + 2}. {pin.label}
                        </span>
                        <span className="font-mono font-normal opacity-65 tabular-nums">
                          {distanceMetersFromPrimary(pin.lat, pin.lng)} m
                        </span>
                      </div>
                      <div className="font-mono text-[11px] tabular-nums mt-0.5" style={{ color: 'var(--m3-on-surface-variant)' }}>
                        {formatCoords(pin.lat, pin.lng)}
                      </div>
                      {pin.note && (
                        <div className="text-xs mt-1">{pin.note}</div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveSecondaryPin(pin.id)}
                      aria-label={`Supprimer le repère ${pin.label}`}
                      className="m3-spring w-9 h-9 rounded-xl flex items-center justify-center shrink-0 cursor-pointer"
                      style={{ color: 'var(--m3-on-surface-variant)' }}
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Satellite Off-Grid Fallback Panel */}
          <div
            className="rounded-[2rem] p-5 space-y-4"
            style={{
              backgroundColor:
                connectionMode === 'satellite'
                  ? 'var(--m3-police-container)'
                  : 'var(--m3-surface-container-low)',
              color:
                connectionMode === 'satellite'
                  ? 'var(--m3-police-on-container)'
                  : 'var(--m3-on-surface)',
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Satellite className="w-5 h-5" aria-hidden="true" />
                  <h2 className="font-display text-base font-bold">
                    Relais satellite hors réseau
                  </h2>
                </div>
                <p className="text-xs leading-relaxed opacity-80">
                  Si tu n’as ni réseau mobile ni Wi-Fi, oriente ton téléphone vers le satellite pour envoyer un paquet compressé.
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  onToggleConnectionMode(connectionMode === 'satellite' ? 'cellular' : 'satellite')
                }
                className="m3-spring min-h-[38px] px-3 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer shrink-0"
                style={{
                  backgroundColor:
                    connectionMode === 'satellite'
                      ? 'var(--m3-police)'
                      : 'var(--m3-surface-container-highest)',
                  color: connectionMode === 'satellite' ? '#FFFFFF' : 'var(--m3-on-surface)',
                }}
              >
                {connectionMode === 'satellite' ? 'Actif' : 'Activer'}
              </button>
            </div>

            {/* Interactive Sky Alignment Slider */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-medium">
                <span className="flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Alignement céleste</span>
                </span>
                <span className="font-mono font-bold tabular-nums">
                  {satLocked ? 'Satellite verrouillé' : `Ajuster de ${satOffset}°`}
                </span>
              </div>

              {/* Clean SVG Sky Arc Indicator */}
              <div className="flex justify-center py-1">
                <svg viewBox="0 0 260 92" className="w-full max-w-[260px]" aria-hidden="true">
                  <path
                    d="M 20 82 A 110 72 0 0 1 240 82"
                    fill="none"
                    stroke="currentColor"
                    strokeOpacity="0.22"
                    strokeWidth="2.5"
                    strokeDasharray="6 6"
                  />
                  {/* Target zone */}
                  <rect
                    x="114"
                    y="6"
                    width="32"
                    height="12"
                    rx="6"
                    fill="currentColor"
                    fillOpacity={satLocked ? '0.9' : '0.28'}
                  />
                  {/* Moving phone pointer */}
                  <g transform={`translate(${130 + satAngle * 1.9}, ${14 + Math.abs(satAngle) * 0.7})`}>
                    <circle
                      r="9"
                      fill={satLocked ? 'var(--m3-mental)' : 'var(--m3-amber)'}
                    />
                    <circle r="4" fill="#FFFFFF" />
                  </g>
                </svg>
              </div>

              <input
                type="range"
                min={-45}
                max={45}
                value={satAngle}
                onChange={(e) => setSatAngle(Number(e.target.value))}
                aria-label="Simuler l'orientation vers le satellite"
                className="w-full accent-[var(--m3-police)] cursor-pointer"
              />
            </div>

            <div
              className="p-3 rounded-xl font-mono text-[11px] leading-relaxed break-all"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--m3-surface-container-lowest) 75%, transparent)',
                color: 'var(--m3-on-surface)',
              }}
            >
              {compactPacket}
            </div>

            <button
              type="button"
              onClick={handleSendSatelliteTest}
              disabled={!satLocked}
              className="m3-spring min-h-[46px] w-full rounded-2xl text-xs font-bold cursor-pointer disabled:opacity-45"
              style={{
                backgroundColor: satLocked
                  ? 'var(--m3-police)'
                  : 'var(--m3-surface-container-highest)',
                color: satLocked ? '#FFFFFF' : 'var(--m3-on-surface)',
              }}
            >
              {satLocked ? 'Simuler l’envoi par satellite' : 'Aligne le curseur au centre pour verrouiller'}
            </button>

            {satSentAt && (
              <p className="text-xs font-semibold tabular-nums">
                Paquet d’urgence relayé à {satSentAt} (simulation locale).
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
