import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  MapPin,
  RotateCcw,
  Send,
  Smartphone,
  VolumeX,
} from 'lucide-react';
import {
  QUICK_REPLY_BUTTONS,
  QUICK_SITUATION_PRESETS,
  SERVICE_ORDER,
  SILENT_OPENING_MESSAGE,
  getDispatcherFollowUp,
} from '../data/emergencyConfig';
import type {
  ChatMessage,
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
  formatCoords,
  formatTimeNow,
} from '../utils/alertPayload';
import { ServiceIcon } from './ServiceIcon';

interface SilentModeViewProps {
  region: RegionConfig;
  selectedService: ServiceId;
  position: GeoPosition;
  secondaryPins: SecondaryPin[];
  triage: TriageState;
  medical: MedicalProfile;
  connectionMode: ConnectionMode;
  onSelectService: (id: ServiceId) => void;
  onUpdateTriage: (patch: Partial<TriageState>) => void;
  onOpenMap: () => void;
}

export function SilentModeView({
  region,
  selectedService,
  position,
  secondaryPins,
  triage,
  medical,
  connectionMode,
  onSelectService,
  onUpdateTriage,
  onOpenMap,
}: SilentModeViewProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    const now = formatTimeNow();
    return [
      {
        id: 'sys-init',
        sender: 'system',
        text: `Canal silencieux prêt · Position ${formatCoords(position.lat, position.lng)} (±${Math.round(position.accuracyMeters)} m)${
          secondaryPins.length > 0 ? ` · ${secondaryPins.length} repère secondaire joint` : ''
        }`,
        timestamp: now,
      },
      {
        id: 'user-opening',
        sender: 'user',
        text: SILENT_OPENING_MESSAGE,
        timestamp: now,
        meta: 'Envoi automatique',
      },
      {
        id: 'disp-welcome',
        sender: 'dispatcher',
        text: 'Opérateur secours en ligne. Votre position GPS est affichée. Choisissez la situation en un appui ou écrivez un mot.',
        timestamp: now,
      },
    ];
  });
  const [suggestedReplies, setSuggestedReplies] = useState<string[]>(QUICK_REPLY_BUTTONS);
  const [draft, setDraft] = useState('');
  const [typing, setTyping] = useState(false);
  const [copied, setCopied] = useState(false);
  const [stealthBlackout, setStealthBlackout] = useState(false);
  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const replyTimerRef = useRef<number | null>(null);

  const serviceInfo = region.services[selectedService];

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, typing]);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current !== null) {
        window.clearTimeout(replyTimerRef.current);
      }
    };
  }, []);

  const sendMessage = (text: string, labelForSituation?: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const msg: ChatMessage = {
      id: `u-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      sender: 'user',
      text: trimmed,
      timestamp: formatTimeNow(),
    };
    setMessages((prev) => [...prev, msg]);
    setDraft('');

    if (labelForSituation) {
      onUpdateTriage({ situation: labelForSituation });
    }

    setTyping(true);
    if (replyTimerRef.current !== null) {
      window.clearTimeout(replyTimerRef.current);
    }
    replyTimerRef.current = window.setTimeout(() => {
      const followUp = getDispatcherFollowUp(trimmed);
      setMessages((prev) => [
        ...prev,
        {
          id: `d-${Date.now()}`,
          sender: 'dispatcher',
          text: followUp.reply,
          timestamp: formatTimeNow(),
        },
      ]);
      setSuggestedReplies(followUp.suggestions);
      setTyping(false);
    }, 680);
  };

  const resetConversation = () => {
    const now = formatTimeNow();
    setMessages([
      {
        id: `sys-${Date.now()}`,
        sender: 'system',
        text: `Nouvelle session silencieuse · Position ${formatCoords(position.lat, position.lng)}`,
        timestamp: now,
      },
      {
        id: `u-init-${Date.now()}`,
        sender: 'user',
        text: SILENT_OPENING_MESSAGE,
        timestamp: now,
        meta: 'Envoi automatique',
      },
      {
        id: `d-init-${Date.now()}`,
        sender: 'dispatcher',
        text: 'Opérateur secours en ligne. Votre position GPS est affichée. Choisissez la situation en un appui ou écrivez un mot.',
        timestamp: now,
      },
    ]);
    setSuggestedReplies(QUICK_REPLY_BUTTONS);
    setTyping(false);
  };

  const summaryText = buildEmergencySummary({
    region,
    serviceId: selectedService,
    position,
    secondaryPins,
    triage,
    medical,
    connectionMode,
    silent: true,
  });

  const handleCopySummary = async () => {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="animate-fade-up relative">
      {/* Ultra-low-glare stealth blackout overlay for hiding situations */}
      {stealthBlackout && (
        <div
          className="fixed inset-0 z-50 bg-[#050505] text-[#4A4342] flex flex-col items-center justify-between p-8 select-none"
          role="dialog"
          aria-label="Écran assombri pour rester discret"
        >
          <div className="text-xs font-mono tabular-nums mt-8">
            {formatTimeNow()} · Alerte silencieuse maintenue
          </div>
          <div className="text-center space-y-2 max-w-xs">
            <div className="font-mono text-2xl text-[#6E6362] tabular-nums">
              {formatTimeNow()}
            </div>
            <p className="text-xs leading-relaxed">
              Écran assombri pour réduire la lumière si tu te caches. Ta position reste prête à être transmise.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setStealthBlackout(false)}
            className="m3-spring min-h-[52px] px-7 py-3 rounded-2xl border border-[#2C2726] text-[#9B8D8B] text-sm font-medium flex items-center gap-2 cursor-pointer mb-6"
          >
            <Eye className="w-4 h-4" aria-hidden="true" />
            <span>Réafficher l’écran</span>
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Live Silent Chat Stream */}
        <section
          className="lg:col-span-7 xl:col-span-8 rounded-[2rem] flex flex-col overflow-hidden"
          style={{
            backgroundColor: 'var(--m3-surface-container-low)',
            minHeight: 'calc(100dvh - 205px)',
          }}
        >
          {/* Compact Chat Header */}
          <div
            className="px-5 py-4 flex items-center justify-between gap-3 border-b"
            style={{
              backgroundColor: 'var(--m3-surface-container)',
              borderColor: 'var(--m3-outline-variant)',
            }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--m3-primary-container)',
                  color: 'var(--m3-on-primary-container)',
                }}
              >
                <VolumeX className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h1 className="font-display font-bold text-base truncate">
                  Je ne peux pas parler
                </h1>
                <div className="text-xs truncate" style={{ color: 'var(--m3-on-surface-variant)' }}>
                  Son coupé · {serviceInfo.label} · SMS {serviceInfo.smsNumber}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => setStealthBlackout(true)}
                className="m3-spring min-h-[40px] px-3 rounded-xl text-xs font-semibold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                style={{
                  backgroundColor: 'var(--m3-surface-container-highest)',
                  color: 'var(--m3-on-surface)',
                }}
                aria-label="Assombrir l'écran pour rester discret"
              >
                <EyeOff className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">Écran noir</span>
              </button>
              <button
                type="button"
                onClick={resetConversation}
                className="m3-spring w-10 h-10 rounded-xl flex items-center justify-center cursor-pointer"
                style={{
                  backgroundColor: 'var(--m3-surface-container-highest)',
                  color: 'var(--m3-on-surface-variant)',
                }}
                aria-label="Réinitialiser la simulation de discussion"
                title="Réinitialiser"
              >
                <RotateCcw className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5 max-h-[52vh] lg:max-h-[56vh]">
            {messages.map((msg) => {
              if (msg.sender === 'system') {
                return (
                  <div
                    key={msg.id}
                    className="text-center text-xs px-4 py-2 mx-auto max-w-md"
                    style={{ color: 'var(--m3-on-surface-variant)' }}
                  >
                    {msg.text}
                  </div>
                );
              }
              const isUser = msg.sender === 'user';
              return (
                <div
                  key={msg.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] sm:max-w-[75%] px-4 py-3 text-sm leading-relaxed ${
                      isUser
                        ? 'rounded-[1.4rem] rounded-br-md'
                        : 'rounded-[1.4rem] rounded-bl-md'
                    }`}
                    style={
                      isUser
                        ? {
                            backgroundColor: 'var(--m3-primary)',
                            color: 'var(--m3-on-primary)',
                          }
                        : {
                            backgroundColor: 'var(--m3-surface-container-highest)',
                            color: 'var(--m3-on-surface)',
                          }
                    }
                  >
                    {msg.text}
                  </div>
                  <div
                    className="mt-1 px-1 text-[11px] tabular-nums"
                    style={{ color: 'var(--m3-on-surface-variant)' }}
                  >
                    {isUser ? msg.meta || 'Envoyé' : 'Opérateur'} · {msg.timestamp}
                  </div>
                </div>
              );
            })}

            {typing && (
              <div className="flex items-start">
                <div
                  className="px-4 py-3 rounded-[1.4rem] rounded-bl-md text-xs font-medium"
                  style={{
                    backgroundColor: 'var(--m3-surface-container-highest)',
                    color: 'var(--m3-on-surface-variant)',
                  }}
                >
                  L’opérateur écrit…
                </div>
              </div>
            )}
            <div ref={scrollEndRef} />
          </div>

          {/* Preset Quick-Tap Answer Rail */}
          <div
            className="px-4 pt-3 pb-2 border-t space-y-2.5"
            style={{
              backgroundColor: 'var(--m3-surface-container)',
              borderColor: 'var(--m3-outline-variant)',
            }}
          >
            <div className="text-[11px] font-semibold" style={{ color: 'var(--m3-on-surface-variant)' }}>
              Réponses rapides en un appui
            </div>
            <div className="flex flex-wrap gap-2">
              {suggestedReplies.map((reply) => (
                <button
                  key={reply}
                  type="button"
                  onClick={() => sendMessage(reply)}
                  className="m3-spring min-h-[42px] px-4 py-2 rounded-2xl text-xs sm:text-[13px] font-semibold whitespace-nowrap cursor-pointer border"
                  style={{
                    backgroundColor: 'var(--m3-surface-container-lowest)',
                    borderColor: 'var(--m3-outline-variant)',
                    color: 'var(--m3-on-surface)',
                  }}
                >
                  {reply}
                </button>
              ))}
            </div>
          </div>

          {/* Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(draft);
            }}
            className="p-3 sm:p-4 flex items-center gap-2.5"
            style={{ backgroundColor: 'var(--m3-surface-container)' }}
          >
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="Écrire un détail discret (ex : code porte, couleur veste…)"
              className="flex-1 min-h-[48px] px-4 rounded-2xl text-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--m3-primary)]"
              style={{
                backgroundColor: 'var(--m3-surface-container-lowest)',
                color: 'var(--m3-on-surface)',
              }}
            />
            <button
              type="submit"
              disabled={!draft.trim()}
              aria-label="Envoyer le message"
              className="m3-spring w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-40"
              style={{
                backgroundColor: 'var(--m3-primary)',
                color: 'var(--m3-on-primary)',
              }}
            >
              <Send className="w-5 h-5" aria-hidden="true" />
            </button>
          </form>
        </section>

        {/* Right: Quick Situations, Service Switcher & Real SMS Dispatch */}
        <aside className="lg:col-span-5 xl:col-span-4 space-y-4">
          {/* Quick Situation Cards */}
          <div
            className="rounded-[2rem] p-5 space-y-3"
            style={{ backgroundColor: 'var(--m3-surface-container-low)' }}
          >
            <h2 className="font-display text-base font-bold">
              Décrire la situation sans taper
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
              {QUICK_SITUATION_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => {
                    onSelectService(preset.service);
                    sendMessage(preset.text, preset.label);
                  }}
                  className="m3-spring min-h-[46px] px-4 py-2.5 rounded-2xl flex items-center justify-between gap-2 text-left text-sm font-semibold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--m3-surface-container-high)',
                    color: 'var(--m3-on-surface)',
                  }}
                >
                  <span className="truncate">{preset.label}</span>
                  <span className="text-[11px] font-medium opacity-70 whitespace-nowrap shrink-0">
                    {region.services[preset.service].shortLabel}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Target Service Selector */}
          <div
            className="rounded-[2rem] p-5 space-y-3"
            style={{ backgroundColor: 'var(--m3-surface-container-low)' }}
          >
            <h2 className="font-display text-sm font-bold">Service destinataire</h2>
            <div className="grid grid-cols-2 gap-2">
              {SERVICE_ORDER.map((id) => {
                const svc = region.services[id];
                const active = selectedService === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => onSelectService(id)}
                    className="m3-spring min-h-[46px] px-3 py-2 rounded-2xl flex items-center gap-2 text-left text-xs font-bold cursor-pointer border"
                    style={
                      active
                        ? {
                            backgroundColor: svc.bgVar,
                            color: svc.fgVar,
                            borderColor: 'transparent',
                          }
                        : {
                            backgroundColor: 'var(--m3-surface-container-lowest)',
                            color: 'var(--m3-on-surface-variant)',
                            borderColor: 'var(--m3-outline-variant)',
                          }
                    }
                  >
                    <ServiceIcon id={id} className="w-4 h-4 shrink-0" />
                    <span className="truncate">{svc.shortLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Real SMS & Copy Actions */}
          <div
            className="rounded-[2rem] p-5 space-y-3"
            style={{ backgroundColor: 'var(--m3-surface-container-low)' }}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="font-display text-sm font-bold">
                  Transmettre pour de vrai par SMS
                </h2>
                <p className="text-xs mt-1 leading-relaxed" style={{ color: 'var(--m3-on-surface-variant)' }}>
                  Ouvre ton application Messages avec ta position GPS et tes repères déjà remplis.
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenMap}
                className="m3-spring w-10 h-10 rounded-xl flex items-center justify-center shrink-0 cursor-pointer"
                style={{
                  backgroundColor: 'var(--m3-surface-container-highest)',
                  color: 'var(--m3-on-surface)',
                }}
                aria-label="Modifier les repères sur la carte"
              >
                <MapPin className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="flex flex-col gap-2">
              <a
                href={buildSmsHref(serviceInfo.smsNumber, summaryText)}
                className="m3-spring min-h-[48px] px-4 py-3 rounded-2xl flex items-center justify-center gap-2 font-display font-bold text-sm"
                style={{
                  backgroundColor: 'var(--m3-primary)',
                  color: 'var(--m3-on-primary)',
                }}
              >
                <Smartphone className="w-4 h-4" aria-hidden="true" />
                <span>Ouvrir SMS vers le {serviceInfo.smsNumber}</span>
              </a>

              <button
                type="button"
                onClick={handleCopySummary}
                className="m3-spring min-h-[44px] px-4 py-2.5 rounded-2xl flex items-center justify-center gap-2 text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: 'var(--m3-surface-container-highest)',
                  color: 'var(--m3-on-surface)',
                }}
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" aria-hidden="true" />
                    <span>Message d’urgence copié</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" aria-hidden="true" />
                    <span>Copier le message complet</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
