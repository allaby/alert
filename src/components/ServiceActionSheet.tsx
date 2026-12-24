import { useState } from 'react';
import { Check, Copy, Phone, Smartphone, VolumeX, X } from 'lucide-react';
import type {
  ConnectionMode,
  GeoPosition,
  MedicalProfile,
  RegionConfig,
  SecondaryPin,
  ServiceId,
  TriageState,
} from '../types/emergency';
import {
  buildEmergencySummary,
  buildSmsHref,
  buildTelHref,
} from '../utils/alertPayload';
import { ServiceIcon } from './ServiceIcon';

interface ServiceActionSheetProps {
  region: RegionConfig;
  serviceId: ServiceId | 'universal' | null;
  position: GeoPosition;
  secondaryPins: SecondaryPin[];
  triage: TriageState;
  medical: MedicalProfile;
  connectionMode: ConnectionMode;
  onClose: () => void;
  onStartSilentChat: (serviceId: ServiceId) => void;
}

export function ServiceActionSheet({
  region,
  serviceId,
  position,
  secondaryPins,
  triage,
  medical,
  connectionMode,
  onClose,
  onStartSilentChat,
}: ServiceActionSheetProps) {
  const [copied, setCopied] = useState(false);

  if (!serviceId) return null;

  const isUniversal = serviceId === 'universal';
  const service = isUniversal ? null : region.services[serviceId];
  const dialNumber = isUniversal ? region.universalNumber : service!.number;
  const smsNumber = isUniversal ? region.smsUniversal : service!.smsNumber;
  const title = isUniversal ? `Urgences générales (${region.name})` : service!.label;
  const subtitle = isUniversal
    ? 'Redirection rapide vers le centre de secours le plus proche'
    : service!.description;

  const summary = buildEmergencySummary({
    region,
    serviceId: isUniversal ? null : serviceId,
    position,
    secondaryPins,
    triage,
    medical,
    connectionMode,
    silent: false,
  });

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/55 backdrop-blur-sm animate-fade-up"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title}
    >
      <div
        className="w-full sm:max-w-lg rounded-t-[2.25rem] sm:rounded-[2.25rem] p-5 sm:p-6 space-y-5 shadow-2xl max-h-[90dvh] overflow-y-auto pb-safe"
        style={{
          backgroundColor: 'var(--m3-surface-container-low)',
          color: 'var(--m3-on-surface)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="sm:hidden w-10 h-1.5 rounded-full mx-auto -mt-1 opacity-30" style={{ backgroundColor: 'var(--m3-on-surface)' }} />

        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3.5 min-w-0">
            <div
              className="w-13 h-13 rounded-[1.25rem] flex items-center justify-center shrink-0"
              style={{
                backgroundColor: service ? service.bgVar : 'var(--m3-primary-container)',
                color: service ? service.fgVar : 'var(--m3-on-primary-container)',
              }}
            >
              {service ? (
                <ServiceIcon id={service.id} className="w-6 h-6" strokeWidth={2.4} />
              ) : (
                <Phone className="w-6 h-6" strokeWidth={2.4} aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-xl font-extrabold tracking-tight leading-tight">
                {title}
              </h2>
              <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--m3-on-surface-variant)' }}>
                {subtitle}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="m3-spring w-10 h-10 rounded-full flex items-center justify-center shrink-0 cursor-pointer"
            style={{ backgroundColor: 'var(--m3-surface-container-highest)' }}
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Primary Expressive Action Buttons */}
        <div className="space-y-2.5">
          <a
            href={buildTelHref(dialNumber)}
            className="m3-spring m3-morph w-full min-h-[58px] px-5 py-3.5 rounded-2xl flex items-center justify-center gap-2.5 font-display font-bold text-base"
            style={{
              backgroundColor: 'var(--m3-primary)',
              color: 'var(--m3-on-primary)',
            }}
          >
            <Phone className="w-5 h-5" strokeWidth={2.4} aria-hidden="true" />
            <span>Appeler le {dialNumber}</span>
          </a>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                onClose();
                onStartSilentChat(isUniversal ? 'police' : serviceId);
              }}
              className="m3-spring min-h-[50px] px-4 py-3 rounded-2xl flex items-center justify-center gap-2 font-display font-bold text-sm cursor-pointer"
              style={{
                backgroundColor: 'var(--m3-surface-container-highest)',
                color: 'var(--m3-on-surface)',
              }}
            >
              <VolumeX className="w-4 h-4" aria-hidden="true" />
              <span>Je ne peux pas parler</span>
            </button>

            <a
              href={buildSmsHref(smsNumber, summary)}
              className="m3-spring min-h-[50px] px-4 py-3 rounded-2xl flex items-center justify-center gap-2 font-display font-bold text-sm"
              style={{
                backgroundColor: 'var(--m3-surface-container-highest)',
                color: 'var(--m3-on-surface)',
              }}
            >
              <Smartphone className="w-4 h-4" aria-hidden="true" />
              <span>SMS ({smsNumber})</span>
            </a>
          </div>
        </div>

        {/* Exact Emergency Summary Preview */}
        <div
          className="rounded-2xl p-4 space-y-2.5"
          style={{ backgroundColor: 'var(--m3-surface-container)' }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold" style={{ color: 'var(--m3-on-surface-variant)' }}>
              Fiche transmise avec ta position
            </span>
            <button
              type="button"
              onClick={handleCopy}
              className="m3-spring inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer min-h-[32px] px-2"
              style={{ color: 'var(--m3-primary)' }}
            >
              {copied ? (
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
          <pre
            className="font-mono text-[11px] leading-relaxed whitespace-pre-wrap break-words"
            style={{ color: 'var(--m3-on-surface)' }}
          >
            {summary}
          </pre>
        </div>
      </div>
    </div>
  );
}
