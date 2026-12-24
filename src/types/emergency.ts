export type AppTab = 'home' | 'silent' | 'map' | 'medical';

export type ServiceId = 'police' | 'fire' | 'medical' | 'mental';

export type RegionCode = 'BJ';

export type ConnectionMode = 'cellular' | 'satellite';

export type ThemePreference = 'system' | 'light' | 'dark';

export interface EmergencyServiceInfo {
  id: ServiceId;
  label: string;
  shortLabel: string;
  description: string;
  number: string;
  smsNumber: string;
  bgVar: string;
  fgVar: string;
  accentVar: string;
  examples: string[];
}

export interface AdditionalBeninLine {
  number: string;
  label: string;
  description: string;
}

export interface RegionConfig {
  code: RegionCode;
  name: string;
  dialPrefix: string;
  universalNumber: string;
  smsUniversal: string;
  services: Record<ServiceId, EmergencyServiceInfo>;
  additionalLines: AdditionalBeninLine[];
}

export interface GeoPosition {
  lat: number;
  lng: number;
  accuracyMeters: number;
  altitudeMeters?: number | null;
  source: 'gps' | 'manual' | 'default';
  updatedAt: string;
  addressLabel: string;
}

export interface SecondaryPin {
  id: string;
  label: string;
  note: string;
  category: 'victim' | 'accident' | 'hazard' | 'access';
  mapX: number;
  mapY: number;
  lat: number;
  lng: number;
  createdAt: string;
}

export interface TriageState {
  forWho: 'self' | 'someone_else' | 'witness';
  isSafeNow: 'yes' | 'no' | 'unsure';
  peopleCount: '1' | '2' | '3+';
  floorOrDetail: string;
  situation: string;
  shareMedicalId: boolean;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'dispatcher' | 'system';
  text: string;
  timestamp: string;
  meta?: string;
}

export interface EmergencyContact {
  id: string;
  name: string;
  relation: string;
  phone: string;
  autoNotify: boolean;
}

export interface MedicalProfile {
  fullName: string;
  birthYear: string;
  bloodType: string;
  allergies: string;
  conditions: string;
  medications: string;
  organDonor: boolean;
  notes: string;
}
