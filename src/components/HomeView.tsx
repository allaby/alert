import {
  ArrowRight,
  Crosshair,
  MapPin,
  MessageSquareOff,
  Phone,
  Satellite,
  ShieldCheck,
  Users,
  VolumeX,
} from 'lucide-react';
import { SERVICE_ORDER } from '../data/emergencyConfig';
import type {
  ConnectionMode,
  GeoPosition,
  RegionConfig,
  SecondaryPin,
  ServiceId,
  TriageState,
} from '../types/emergency';
import { formatCoords } from '../utils/alertPayload';
import { ServiceIcon } from './ServiceIcon';

interface HomeViewProps {
  region: RegionConfig;
  position: GeoPosition;
  secondaryPins: SecondaryPin[];
  connectionMode: ConnectionMode;
  triage: TriageState;
  locating: boolean;
  onUpdateTriage: (patch: Partial<TriageState>) => void;
  onOpenSilentMode: (serviceId?: ServiceId) => void;
  onOpenServiceSheet: (serviceId: ServiceId) => void;
  onCallUniversal: () => void;
  onOpenMap: () => void;
  onRefreshLocation: () => void;
  onToggleConnectionMode: (mode: ConnectionMode) => void;
}

export function HomeView({
  region,
  position,
  secondaryPins,
  connectionMode,
  triage,
  locating,
  onUpdateTriage,
  onOpenSilentMode,
  onOpenServiceSheet,
  onCallUniversal,
  onOpenMap,
  onRefreshLocation,
  onToggleConnectionMode,
}: HomeViewProps) {
  return (
    <div className="space-y-6 animate-fade-up">
      {/* Main Expressive Grid — Single-column mobile, balanced 2-column desktop */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 items-stretch">
        {/* Left Dominant Focal Zone: Silent Mode + Universal SOS */}
        <section className="lg:col-span-5 flex flex-col gap-4">
          {/* Primary Expressive Hero Action: "Je ne peux pas parler" */}
          <div
            className="relative overflow-hidden rounded-[2rem] p-6 sm:p-7 flex flex-col justify-between min-h-[250px] sm:min-h-[280px] flex-1"
            style={{
              backgroundColor: 'var(--m3-primary-container)',
              color: 'var(--m3-on-primary-container)',
            }}
          >
            {/* Subtle expressive organic background geometry */}
            <div
              className="pointer-events-none absolute -right-12 -top-12 w-48 h-48 opacity-15 m3-cookie-shape"
              style={{ backgroundColor: 'var(--m3-primary)' }}
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute -left-8 -bottom-12 w-36 h-36 opacity-10 rounded-full"
              style={{ backgroundColor: 'var(--m3-primary)' }}
              aria-hidden="true"
            />

            <div className="relative z-10 space-y-3">
              <div className="flex items-center gap-2 text-xs font-medium opacity-80">
                <span>Mode discret</span>
                <span aria-hidden="true">·</span>
                <span>{connectionMode === 'satellite' ? 'Satellite prêt' : 'GPS actif'}</span>
              </div>

              <h1 className="font-display text-[clamp(1.75rem,3vw,2.4rem)] font-extrabold leading-[1.08] tracking-tight text-balance">
                Besoin d’aide sans faire de bruit ?
              </h1>

              <p className="text-sm sm:text-[15px] leading-relaxed opacity-85 max-w-[38ch]">
                Lance une alerte silencieuse avec ta position exacte et réponds aux secours par simples pressions.
              </p>
            </div>

            <div className="relative z-10 mt-6 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => onOpenSilentMode()}
                className="m3-spring m3-morph flex-1 min-h-[56px] px-5 py-3.5 rounded-2xl flex items-center justify-center gap-2.5 font-display font-bold text-[15px] whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--m3-primary)]"
                style={{
                  backgroundColor: 'var(--m3-primary)',
                  color: 'var(--m3-on-primary)',
                }}
              >
                <VolumeX className="w-5 h-5 shrink-0" strokeWidth={2.4} aria-hidden="true" />
                <span>Je ne peux pas parler</span>
              </button>

              <button
                type="button"
                onClick={onCallUniversal}
                className="m3-spring min-h-[56px] px-5 py-3.5 rounded-2xl flex items-center justify-center gap-2 font-display font-bold text-[15px] whitespace-nowrap shrink-0 cursor-pointer border focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--m3-primary)]"
                style={{
                  borderColor: 'color-mix(in srgb, var(--m3-on-primary-container) 28%, transparent)',
                  backgroundColor: 'color-mix(in srgb, var(--m3-surface-container-lowest) 55%, transparent)',
                  color: 'var(--m3-on-primary-container)',
                }}
              >
                <Phone className="w-4 h-4 shrink-0" strokeWidth={2.4} aria-hidden="true" />
                <span className="font-mono tabular-nums">{region.universalNumber}</span>
              </button>
            </div>
          </div>

          {/* Live Location & Satellite Readiness Bar */}
          <div
            className="rounded-[1.75rem] p-4 sm:p-5 flex flex-col gap-3"
            style={{ backgroundColor: 'var(--m3-surface-container)' }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--m3-surface-container-highest)',
                    color: 'var(--m3-on-surface)',
                  }}
                >
                  {connectionMode === 'satellite' ? (
                    <Satellite className="w-5 h-5" aria-hidden="true" />
                  ) : (
                    <MapPin className="w-5 h-5" aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-medium" style={{ color: 'var(--m3-on-surface-variant)' }}>
                    {connectionMode === 'satellite' ? 'Position hors réseau' : 'Position prête à transmettre'}
                    {' · '}
                    <span className="tabular-nums">±{Math.round(position.accuracyMeters)} m</span>
                  </div>
                  <div className="font-display font-bold text-sm sm:text-[15px] truncate mt-0.5">
                    {position.addressLabel || 'Coordonnées GPS verrouillées'}
                  </div>
                  <div
                    className="font-mono text-xs tabular-nums mt-0.5 truncate"
                    style={{ color: 'var(--m3-on-surface-variant)' }}
                  >
                    {formatCoords(position.lat, position.lng)}
                    {secondaryPins.length > 0 && ` · +${secondaryPins.length} repère`}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onRefreshLocation}
                disabled={locating}
                aria-label="Actualiser la position GPS"
                className="m3-spring w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-50"
                style={{
                  backgroundColor: 'var(--m3-surface-container-lowest)',
                  color: 'var(--m3-on-surface)',
                }}
              >
                <Crosshair className={`w-5 h-5 ${locating ? 'animate-spin' : ''}`} aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--m3-outline-variant)]/50">
              {/* Interactive Connection Mode Segmented Buttons */}
              <div
                className="flex items-center gap-1 p-1 rounded-xl"
                style={{ backgroundColor: 'var(--m3-surface-container-high)' }}
              >
                <button
                  type="button"
                  onClick={() => onToggleConnectionMode('cellular')}
                  className="m3-spring px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer min-h-[34px]"
                  style={{
                    backgroundColor:
                      connectionMode === 'cellular' ? 'var(--m3-surface-container-lowest)' : 'transparent',
                    color:
                      connectionMode === 'cellular' ? 'var(--m3-on-surface)' : 'var(--m3-on-surface-variant)',
                  }}
                >
                  Réseau mobile
                </button>
                <button
                  type="button"
                  onClick={() => onToggleConnectionMode('satellite')}
                  className="m3-spring px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap cursor-pointer min-h-[34px]"
                  style={{
                    backgroundColor:
                      connectionMode === 'satellite' ? 'var(--m3-surface-container-lowest)' : 'transparent',
                    color:
                      connectionMode === 'satellite' ? 'var(--m3-on-surface)' : 'var(--m3-on-surface-variant)',
                  }}
                >
                  Satellite
                </button>
              </div>

              <button
                type="button"
                onClick={onOpenMap}
                className="m3-spring min-h-[38px] px-3 py-1.5 rounded-xl flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer"
                style={{ color: 'var(--m3-primary)' }}
              >
                <span>Placer un repère</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        {/* Right Expressive 2×2 Service Tiles Grid */}
        <section className="lg:col-span-7 flex flex-col gap-4">
          <div className="flex items-baseline justify-between gap-4 px-1">
            <h2 className="font-display text-lg sm:text-xl font-bold tracking-tight">
              Accès direct par service
            </h2>
            <span className="text-xs font-medium whitespace-nowrap" style={{ color: 'var(--m3-on-surface-variant)' }}>
              {region.name} · SAMU {region.universalNumber} · Sécurité {region.smsUniversal}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3.5 sm:gap-4 flex-1">
            {SERVICE_ORDER.map((id) => {
              const service = region.services[id];
              return (
                <div
                  key={service.id}
                  className="m3-spring m3-morph-tile p-4 sm:p-5 flex flex-col justify-between min-h-[178px] sm:min-h-[196px] text-left relative overflow-hidden"
                  style={{
                    backgroundColor: service.bgVar,
                    color: service.fgVar,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => onOpenServiceSheet(service.id)}
                    className="w-full text-left flex-1 flex flex-col justify-between cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current rounded-xl"
                  >
                    <div className="flex items-start justify-between gap-2 w-full">
                      <div
                        className="w-12 h-12 rounded-[1.15rem] flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: 'color-mix(in srgb, currentColor 11%, transparent)',
                        }}
                      >
                        <ServiceIcon id={service.id} className="w-6 h-6" strokeWidth={2.3} />
                      </div>
                      <span className="font-mono text-lg sm:text-2xl font-bold tabular-nums tracking-tight leading-none">
                        {service.number.length > 5 ? '24/7' : service.number}
                      </span>
                    </div>

                    <div className="mt-4 space-y-1">
                      <div className="font-display text-lg sm:text-[21px] font-extrabold leading-tight tracking-tight">
                        {service.label}
                      </div>
                      <p className="text-xs sm:text-[13px] leading-snug opacity-80 line-clamp-2">
                        {service.description}
                      </p>
                    </div>
                  </button>

                  {/* Bottom quick affordance row */}
                  <div className="flex items-center justify-between gap-2 mt-3 pt-2.5 border-t border-current/12">
                    <button
                      type="button"
                      onClick={() => onOpenServiceSheet(service.id)}
                      className="m3-spring min-h-[36px] inline-flex items-center gap-1.5 text-xs font-bold whitespace-nowrap cursor-pointer"
                    >
                      <Phone className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Appeler</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenSilentMode(service.id)}
                      className="m3-spring min-h-[36px] inline-flex items-center gap-1.5 text-xs font-bold whitespace-nowrap cursor-pointer opacity-85 hover:opacity-100"
                    >
                      <MessageSquareOff className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Silencieux</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Pre-Operator One-Tap Triage Bar (reduces panic friction before/during dispatch) */}
      <section
        className="rounded-[2rem] p-5 sm:p-6 space-y-5"
        style={{ backgroundColor: 'var(--m3-surface-container-low)' }}
      >
        <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
          <h2 className="font-display text-base sm:text-lg font-bold tracking-tight">
            Pré-répondre en un geste avant l’appel
          </h2>
          <span className="text-xs" style={{ color: 'var(--m3-on-surface-variant)' }}>
            Joint automatiquement à ton message silencieux et à la fiche d’alerte
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {/* Question 1 */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--m3-on-surface-variant)' }}>
              <Users className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Pour qui demandez-vous de l’aide ?</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl" style={{ backgroundColor: 'var(--m3-surface-container-high)' }}>
              {(
                [
                  { id: 'self', label: 'Moi' },
                  { id: 'someone_else', label: 'Un proche' },
                  { id: 'witness', label: 'Témoin' },
                ] as const
              ).map((opt) => {
                const active = triage.forWho === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateTriage({ forWho: opt.id })}
                    className="m3-spring min-h-[42px] px-2 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--m3-surface-container-lowest)' : 'transparent',
                      color: active ? 'var(--m3-on-surface)' : 'var(--m3-on-surface-variant)',
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Question 2 */}
          <div className="space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--m3-on-surface-variant)' }}>
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Êtes-vous en sécurité immédiate ?</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl" style={{ backgroundColor: 'var(--m3-surface-container-high)' }}>
              {(
                [
                  { id: 'yes', label: 'Oui' },
                  { id: 'no', label: 'Non' },
                  { id: 'unsure', label: 'Incertain' },
                ] as const
              ).map((opt) => {
                const active = triage.isSafeNow === opt.id;
                const isDanger = active && opt.id === 'no';
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateTriage({ isSafeNow: opt.id })}
                    className="m3-spring min-h-[42px] px-2 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer"
                    style={{
                      backgroundColor: isDanger
                        ? 'var(--m3-primary)'
                        : active
                          ? 'var(--m3-surface-container-lowest)'
                          : 'transparent',
                      color: isDanger
                        ? 'var(--m3-on-primary)'
                        : active
                          ? 'var(--m3-on-surface)'
                          : 'var(--m3-on-surface-variant)',
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Question 3 */}
          <div className="space-y-2.5">
            <label
              htmlFor="triage-access-detail"
              className="block text-xs font-semibold"
              style={{ color: 'var(--m3-on-surface-variant)' }}
            >
              Étage, porte ou code d’accès (optionnel)
            </label>
            <input
              id="triage-access-detail"
              type="text"
              value={triage.floorOrDetail}
              onChange={(e) => onUpdateTriage({ floorOrDetail: e.target.value })}
              placeholder="Ex : Cotonou, Akpakpa, 2e von après la pharmacie"
              className="w-full min-h-[48px] px-4 rounded-2xl text-sm outline-none transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--m3-primary)]"
              style={{
                backgroundColor: 'var(--m3-surface-container-lowest)',
                color: 'var(--m3-on-surface)',
              }}
            />
          </div>
        </div>
      </section>
    </div>
  );
}
