import type {
  ConnectionMode,
  GeoPosition,
  MedicalProfile,
  RegionConfig,
  SecondaryPin,
  ServiceId,
  TriageState,
} from '../types/emergency';

export function formatCoords(lat: number, lng: number, digits = 5): string {
  return `${lat.toFixed(digits)}, ${lng.toFixed(digits)}`;
}

export function buildCompactSatellitePayload(params: {
  serviceLabel: string;
  position: GeoPosition;
  secondaryPins: SecondaryPin[];
  triage: TriageState;
  silent: boolean;
}): string {
  const flags = [
    params.silent ? 'SILENT' : 'VOICE',
    params.triage.isSafeNow === 'no' ? 'DANGER' : params.triage.isSafeNow === 'yes' ? 'SAFE' : 'UNK',
    `P:${params.triage.peopleCount}`,
  ].join('|');

  const pinPart =
    params.secondaryPins.length > 0
      ? ` P2:${params.secondaryPins[0].lat.toFixed(4)},${params.secondaryPins[0].lng.toFixed(4)}(${params.secondaryPins[0].category})`
      : '';

  return `SOS/${params.serviceLabel.toUpperCase()} [${flags}] GPS:${params.position.lat.toFixed(4)},${params.position.lng.toFixed(4)}±${Math.round(params.position.accuracyMeters)}m${pinPart}`;
}

export function buildEmergencySummary(params: {
  region: RegionConfig;
  serviceId?: ServiceId | null;
  position: GeoPosition;
  secondaryPins: SecondaryPin[];
  triage: TriageState;
  medical: MedicalProfile;
  connectionMode: ConnectionMode;
  silent: boolean;
}): string {
  const serviceName = params.serviceId
    ? params.region.services[params.serviceId].label
    : `Urgences (${params.region.universalNumber})`;

  const lines: string[] = [
    `ALERTE — ${serviceName}`,
    params.silent
      ? "Je ne suis pas en sécurité pour parler, merci de m'écrire par message."
      : 'Demande d’intervention immédiate.',
    `Position principale : ${formatCoords(params.position.lat, params.position.lng)} (±${Math.round(params.position.accuracyMeters)} m)`,
  ];

  if (params.position.addressLabel) {
    lines.push(`Lieu estimé : ${params.position.addressLabel}`);
  }

  if (params.triage.floorOrDetail.trim()) {
    lines.push(`Précision d’accès : ${params.triage.floorOrDetail.trim()}`);
  }

  if (params.triage.situation) {
    lines.push(`Situation : ${params.triage.situation}`);
  }

  const whoMap = {
    self: 'Pour moi',
    someone_else: 'Pour un proche',
    witness: 'Témoin d’un incident',
  };
  const safeMap = {
    yes: 'Oui',
    no: 'Non — danger immédiat',
    unsure: 'Incertain',
  };
  lines.push(
    `Contexte : ${whoMap[params.triage.forWho]} · En sécurité : ${safeMap[params.triage.isSafeNow]} · Personnes : ${params.triage.peopleCount}`
  );

  if (params.secondaryPins.length > 0) {
    params.secondaryPins.forEach((pin, idx) => {
      lines.push(
        `Repère secondaire ${idx + 1} (${pin.label}) : ${formatCoords(pin.lat, pin.lng)}${pin.note ? ` — ${pin.note}` : ''}`
      );
    });
  }

  if (params.triage.shareMedicalId && (params.medical.fullName || params.medical.bloodType || params.medical.allergies || params.medical.conditions)) {
    const medParts = [
      params.medical.fullName,
      params.medical.bloodType ? `Groupe ${params.medical.bloodType}` : '',
      params.medical.allergies ? `Allergies : ${params.medical.allergies}` : '',
      params.medical.conditions ? `Antécédents : ${params.medical.conditions}` : '',
    ].filter(Boolean);
    if (medParts.length > 0) {
      lines.push(`Fiche médicale : ${medParts.join(' · ')}`);
    }
  }

  if (params.connectionMode === 'satellite') {
    lines.push('Mode de transmission : Relais satellite compressé');
  }

  return lines.join('\n');
}

export function buildSmsHref(phone: string, body: string): string {
  const sanitized = phone.replace(/[^\d+]/g, '');
  return `sms:${sanitized}?body=${encodeURIComponent(body)}`;
}

export function buildTelHref(phone: string): string {
  const sanitized = phone.replace(/[^\d+]/g, '');
  return `tel:${sanitized}`;
}

export function formatTimeNow(): string {
  return new Date().toLocaleTimeString('fr-FR', {
    hour: '2-digit',
    minute: '2-digit',
  });
}
