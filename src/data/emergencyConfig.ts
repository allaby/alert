import type { MedicalProfile, RegionConfig, ServiceId, EmergencyContact } from '../types/emergency';

/**
 * Numéros officiels d'urgence et d'assistance en République du Bénin (ARCEP Bénin).
 */
export const BENIN_CONFIG: RegionConfig = {
  code: 'BJ',
  name: 'Bénin',
  dialPrefix: '+229',
  universalNumber: '112',
  smsUniversal: '166',
  services: {
    police: {
      id: 'police',
      label: 'Police Républicaine',
      shortLabel: 'Police',
      description: 'Intrusion, agression, vol, menace immédiate ou trouble à l’ordre public',
      number: '117',
      smsNumber: '166',
      bgVar: 'var(--m3-police-container)',
      fgVar: 'var(--m3-police-on-container)',
      accentVar: 'var(--m3-police)',
      examples: ['Intrusion', 'Agression', 'Danger immédiat'],
    },
    fire: {
      id: 'fire',
      label: 'Sapeurs-Pompiers',
      shortLabel: 'Pompiers',
      description: 'Incendie, accident de la route, personne coincée, secours aux victimes',
      number: '118',
      smsNumber: '166',
      bgVar: 'var(--m3-fire-container)',
      fgVar: 'var(--m3-fire-on-container)',
      accentVar: 'var(--m3-fire)',
      examples: ['Incendie', 'Accident route', 'Secours à personne'],
    },
    medical: {
      id: 'medical',
      label: 'SAMU Bénin',
      shortLabel: 'SAMU',
      description: 'Urgence médicale vitale, malaise grave, blessure sévère, détresse respiratoire',
      number: '112',
      smsNumber: '112',
      bgVar: 'var(--m3-medical-container)',
      fgVar: 'var(--m3-medical-on-container)',
      accentVar: 'var(--m3-medical)',
      examples: ['Malaise', 'Blessure grave', 'Urgence vitale'],
    },
    mental: {
      id: 'mental',
      label: 'Écoute & Détresse',
      shortLabel: 'Écoute',
      description: 'Ligne d’assistance sociale, soutien psychologique et protection des personnes vulnérables (24h/24)',
      number: '138',
      smsNumber: '138',
      bgVar: 'var(--m3-mental-container)',
      fgVar: 'var(--m3-mental-on-container)',
      accentVar: 'var(--m3-mental)',
      examples: ['Soutien 24h/24', 'Enfant en danger', 'Détresse'],
    },
  },
  additionalLines: [
    {
      number: '166',
      label: 'Sécurité publique (Numéro vert)',
      description: 'Ministère de l’Intérieur et de la Sécurité Publique — coordination nationale',
    },
    {
      number: '116',
      label: 'Police Républicaine (ligne secondaire)',
      description: 'Signalement rapide et secours de proximité',
    },
    {
      number: '114',
      label: 'Institut National de la Femme (INF)',
      description: 'Assistance et écoute confidentielle pour les femmes victimes de violences',
    },
    {
      number: '136',
      label: 'Ministère de la Santé',
      description: 'Informations sanitaires et orientation médicale nationale',
    },
  ],
};

export const SERVICE_ORDER: ServiceId[] = ['police', 'fire', 'medical', 'mental'];

export const BENIN_DEFAULT_COORDS = {
  lat: 6.37029,
  lng: 2.39124,
  label: 'Cotonou, Bénin (touche Actualiser pour le GPS réel)',
};

export const SILENT_OPENING_MESSAGE =
  "Je ne suis pas en sécurité pour parler, merci de m'écrire par message.";

export const QUICK_SITUATION_PRESETS: Array<{ label: string; text: string; service: ServiceId }> = [
  {
    label: 'Intrusion / Quelqu’un est là',
    text: "Quelqu'un est entré chez moi / dans la concession. Je dois rester silencieux.",
    service: 'police',
  },
  {
    label: 'Je suis caché(e)',
    text: 'Je suis caché(e) à l’intérieur et j’ai besoin d’une intervention discrète.',
    service: 'police',
  },
  {
    label: 'Urgence médicale',
    text: 'Urgence médicale grave sur ma position. J’ai besoin du SAMU (112).',
    service: 'medical',
  },
  {
    label: 'Accident de la route',
    text: 'Accident de la route signalé sur le repère partagé sur la carte.',
    service: 'fire',
  },
  {
    label: 'Incendie / Fumée',
    text: 'Départ d’incendie ou forte fumée détectée à l’endroit indiqué.',
    service: 'fire',
  },
  {
    label: 'Violence / Danger',
    text: 'Je suis face à une situation de violence et je ne peux pas parler à voix haute.',
    service: 'police',
  },
];

export const QUICK_REPLY_BUTTONS: string[] = [
  'Oui',
  'Non',
  'Je ne sais pas',
  'Envoyez de l’aide maintenant',
  'Arme possible',
  'Je suis blessé(e)',
  'Enfant présent',
  'Le portail est ouvert',
  'J’entends du bruit dehors',
  'J’entends les sirènes',
  'Point de repère ajouté',
  'Batterie faible (< 15%)',
];

export const PIN_CATEGORIES = [
  { id: 'victim', label: 'Personne en danger', hint: 'Autre victime à localiser' },
  { id: 'accident', label: 'Accident', hint: 'Lieu exact de collision' },
  { id: 'hazard', label: 'Danger / Obstacle', hint: 'Feu, fumée, route coupée' },
  { id: 'access', label: 'Entrée secours', hint: 'Portail, von, carrefour' },
] as const;

export const DEFAULT_MEDICAL_PROFILE: MedicalProfile = {
  fullName: '',
  birthYear: '',
  bloodType: '',
  allergies: '',
  conditions: '',
  medications: '',
  organDonor: false,
  notes: '',
};

export const DEFAULT_CONTACTS: EmergencyContact[] = [];

export function getDispatcherFollowUp(userText: string): {
  reply: string;
  suggestions: string[];
} {
  const lower = userText.toLowerCase();

  if (lower.includes('intrusion') || lower.includes('quelqu') || lower.includes('cach')) {
    return {
      reply:
        'Compris. Restez en silence et baissez la luminosité. La personne est-elle toujours à l’intérieur ? Avez-vous vu une arme ?',
      suggestions: ['Oui', 'Non', 'Je ne sais pas', 'Arme possible', 'Je suis caché(e)', 'Enfant présent'],
    };
  }

  if (lower.includes('arme')) {
    return {
      reply:
        'Priorité maximale transmise à la Police Républicaine (117). Restez à couvert et ne vous déplacez pas. Dans quelle pièce vous trouvez-vous ?',
      suggestions: ['Chambre', 'Salle de bain', 'Salon', 'Cour arrière', 'Étage supérieur', 'Je suis seul(e)'],
    };
  }

  if (lower.includes('bless') || lower.includes('médical') || lower.includes('samu')) {
    return {
      reply:
        'Nous orientons une équipe du SAMU (112) vers votre repère GPS. La victime est-elle consciente et respire-t-elle normalement ?',
      suggestions: ['Oui, consciente', 'Respire difficilement', 'Inconsciente', 'Saignement important', 'Le portail est ouvert'],
    };
  }

  if (lower.includes('accident') || lower.includes('incendie') || lower.includes('fum')) {
    return {
      reply:
        'Les Sapeurs-Pompiers (118) sont alertés avec vos coordonnées exactes et vos repères sur la carte. Y a-t-il des personnes bloquées ?',
      suggestions: ['Oui', 'Non', 'Je ne sais pas', 'Fumée épaisse', 'Véhicule retourné', '1–2 blessés'],
    };
  }

  if (lower.includes('sirène')) {
    return {
      reply:
        'Les secours sont à proximité. Restez en sécurité jusqu’à ce que les agents s’identifient clairement.',
      suggestions: ['Compris', 'Le portail est ouvert', 'J’ai éteint la lumière', 'Je reste ici'],
    };
  }

  if (lower.includes('batterie')) {
    return {
      reply:
        'Reçu. Nous avons enregistré votre dernière position GPS précise. Gardez l’écran sombre pour préserver la batterie.',
      suggestions: ['Compris', 'Oui', 'Non', 'Envoyez de l’aide maintenant'],
    };
  }

  return {
    reply:
      'Message reçu et transmis à l’unité en route. Êtes-vous en sécurité à l’instant présent ?',
    suggestions: ['Oui', 'Non', 'Envoyez de l’aide maintenant', 'J’entends les sirènes', 'Le portail est ouvert'],
  };
}
