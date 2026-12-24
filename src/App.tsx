/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useState } from 'react';
import { HeartPulse, MapPin, Phone, ShieldAlert, VolumeX } from 'lucide-react';
import { HomeView } from './components/HomeView';
import { MapSatelliteView } from './components/MapSatelliteView';
import { MedicalContactsView } from './components/MedicalContactsView';
import { ServiceActionSheet } from './components/ServiceActionSheet';
import { SilentModeView } from './components/SilentModeView';
import {
  BENIN_CONFIG,
  BENIN_DEFAULT_COORDS,
  DEFAULT_CONTACTS,
  DEFAULT_MEDICAL_PROFILE,
} from './data/emergencyConfig';
import { useLocalStorage } from './hooks/useLocalStorage';
import type {
  AppTab,
  ConnectionMode,
  EmergencyContact,
  GeoPosition,
  MedicalProfile,
  SecondaryPin,
  ServiceId,
  ThemePreference,
  TriageState,
} from './types/emergency';
import { formatTimeNow } from './utils/alertPayload';

const DEFAULT_POSITION: GeoPosition = {
  lat: BENIN_DEFAULT_COORDS.lat,
  lng: BENIN_DEFAULT_COORDS.lng,
  accuracyMeters: 18,
  altitudeMeters: 12,
  source: 'default',
  updatedAt: formatTimeNow(),
  addressLabel: BENIN_DEFAULT_COORDS.label,
};

const DEFAULT_TRIAGE: TriageState = {
  forWho: 'self',
  isSafeNow: 'unsure',
  peopleCount: '1',
  floorOrDetail: '',
  situation: '',
  shareMedicalId: true,
};

const NAV_ITEMS: Array<{
  id: AppTab;
  label: string;
  shortLabel: string;
  icon: typeof ShieldAlert;
}> = [
  { id: 'home', label: 'Urgences', shortLabel: 'Urgences', icon: ShieldAlert },
  { id: 'silent', label: 'Silencieux', shortLabel: 'Silencieux', icon: VolumeX },
  { id: 'map', label: 'Carte & GPS', shortLabel: 'Carte', icon: MapPin },
  { id: 'medical', label: 'Fiche & Contacts', shortLabel: 'Fiche', icon: HeartPulse },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [medical, setMedical] = useLocalStorage<MedicalProfile>('alerte112_medical', DEFAULT_MEDICAL_PROFILE);
  const [contacts, setContacts] = useLocalStorage<EmergencyContact[]>('alerte112_contacts', DEFAULT_CONTACTS);
  const [secondaryPins, setSecondaryPins] = useLocalStorage<SecondaryPin[]>('alerte112_pins', []);
  const [triage, setTriage] = useLocalStorage<TriageState>('alerte112_triage', DEFAULT_TRIAGE);
  const [position, setPosition] = useState<GeoPosition>(DEFAULT_POSITION);
  const [connectionMode, setConnectionMode] = useState<ConnectionMode>('cellular');
  const [selectedService, setSelectedService] = useState<ServiceId>('police');
  const [sheetService, setSheetService] = useState<ServiceId | 'universal' | null>(null);
  const [locating, setLocating] = useState(false);
  const [themePreference, setThemePreference] = useLocalStorage<ThemePreference>(
    'alerte112_theme',
    'system'
  );

  const region = BENIN_CONFIG;

  // Follow the phone / OS light-dark theme automatically (with optional manual override)
  useEffect(() => {
    const root = document.documentElement;
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const shouldBeDark =
        themePreference === 'dark' || (themePreference === 'system' && mediaQuery.matches);
      root.classList.toggle('dark', shouldBeDark);
    };

    applyTheme();
    mediaQuery.addEventListener('change', applyTheme);
    return () => mediaQuery.removeEventListener('change', applyTheme);
  }, [themePreference]);

  const refreshLocation = useCallback(() => {
    if (!('geolocation' in navigator)) return;
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setPosition({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          accuracyMeters: pos.coords.accuracy || 12,
          altitudeMeters: pos.coords.altitude,
          source: 'gps',
          updatedAt: formatTimeNow(),
          addressLabel: 'Position GPS verrouillée',
        });
        setLocating(false);
      },
      () => {
        setPosition((prev) => ({
          ...prev,
          updatedAt: formatTimeNow(),
          addressLabel:
            prev.source === 'gps'
              ? prev.addressLabel
              : 'Position estimée (autorise le GPS pour plus de précision)',
        }));
        setLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 15000 }
    );
  }, []);

  // Attempt one non-blocking GPS lookup on mount
  useEffect(() => {
    refreshLocation();
  }, [refreshLocation]);

  const handleUpdateTriage = (patch: Partial<TriageState>) => {
    setTriage((prev) => ({ ...prev, ...patch }));
  };

  const handleUpdateMedical = (patch: Partial<MedicalProfile>) => {
    setMedical((prev) => ({ ...prev, ...patch }));
  };

  const handleAddSecondaryPin = (pin: Omit<SecondaryPin, 'id' | 'createdAt'>) => {
    const newPin: SecondaryPin = {
      ...pin,
      id: `pin-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: formatTimeNow(),
    };
    setSecondaryPins((prev) => [...prev, newPin]);
  };

  const handleRemoveSecondaryPin = (id: string) => {
    setSecondaryPins((prev) => prev.filter((p) => p.id !== id));
  };

  const handleAddContact = (contact: Omit<EmergencyContact, 'id'>) => {
    const next: EmergencyContact = {
      ...contact,
      id: `c-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    };
    setContacts((prev) => [...prev, next]);
  };

  const handleRemoveContact = (id: string) => {
    setContacts((prev) => prev.filter((c) => c.id !== id));
  };

  const handleOpenSilentMode = (serviceId?: ServiceId) => {
    if (serviceId) setSelectedService(serviceId);
    setActiveTab('silent');
  };

  return (
    <div
      className="min-h-dvh flex flex-col transition-colors duration-200"
      style={{
        backgroundColor: 'var(--m3-surface)',
        color: 'var(--m3-on-surface)',
      }}
    >
      {/* Top Bar — 3-zone contract, compact <= 56px on mobile */}
      <header
        className="sticky top-0 z-30 backdrop-blur-md border-b pt-safe"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--m3-surface) 88%, transparent)',
          borderColor: 'color-mix(in srgb, var(--m3-outline-variant) 55%, transparent)',
        }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-13 sm:h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text brand wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('home')}
            className="font-display text-lg sm:text-xl font-extrabold tracking-tight whitespace-nowrap shrink-0 cursor-pointer"
            style={{ color: 'var(--m3-on-surface)' }}
          >
            Alerte {region.universalNumber}
          </button>

          {/* Zone 2: Desktop single-line navigation links */}
          <nav className="hidden md:flex items-center gap-6" aria-label="Navigation principale">
            {NAV_ITEMS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className="m3-spring text-sm font-semibold whitespace-nowrap shrink-0 py-1.5 border-b-2 cursor-pointer"
                  style={{
                    color: active ? 'var(--m3-primary)' : 'var(--m3-on-surface-variant)',
                    borderColor: active ? 'var(--m3-primary)' : 'transparent',
                  }}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single primary emergency call action */}
          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={() => setSheetService('universal')}
              className="m3-spring m3-morph min-h-[38px] sm:min-h-[42px] px-4 py-2 rounded-2xl flex items-center gap-2 font-display font-bold text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: 'var(--m3-primary)',
                color: 'var(--m3-on-primary)',
              }}
            >
              <Phone className="w-3.5 h-3.5 sm:w-4 sm:h-4" strokeWidth={2.4} aria-hidden="true" />
              <span className="tabular-nums">Appeler {region.universalNumber}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 pb-24 md:pb-10">
        {activeTab === 'home' && (
          <HomeView
            region={region}
            position={position}
            secondaryPins={secondaryPins}
            connectionMode={connectionMode}
            triage={triage}
            locating={locating}
            onUpdateTriage={handleUpdateTriage}
            onOpenSilentMode={handleOpenSilentMode}
            onOpenServiceSheet={(id) => setSheetService(id)}
            onCallUniversal={() => setSheetService('universal')}
            onOpenMap={() => setActiveTab('map')}
            onRefreshLocation={refreshLocation}
            onToggleConnectionMode={setConnectionMode}
          />
        )}

        {activeTab === 'silent' && (
          <SilentModeView
            region={region}
            selectedService={selectedService}
            position={position}
            secondaryPins={secondaryPins}
            triage={triage}
            medical={medical}
            connectionMode={connectionMode}
            onSelectService={setSelectedService}
            onUpdateTriage={handleUpdateTriage}
            onOpenMap={() => setActiveTab('map')}
          />
        )}

        {activeTab === 'map' && (
          <MapSatelliteView
            region={region}
            selectedService={selectedService}
            position={position}
            secondaryPins={secondaryPins}
            connectionMode={connectionMode}
            triage={triage}
            locating={locating}
            onRefreshLocation={refreshLocation}
            onUpdateAddressLabel={(addressLabel) =>
              setPosition((prev) => ({ ...prev, addressLabel, source: 'manual' }))
            }
            onAddSecondaryPin={handleAddSecondaryPin}
            onRemoveSecondaryPin={handleRemoveSecondaryPin}
            onToggleConnectionMode={setConnectionMode}
          />
        )}

        {activeTab === 'medical' && (
          <MedicalContactsView
            region={region}
            themePreference={themePreference}
            medical={medical}
            contacts={contacts}
            triage={triage}
            position={position}
            secondaryPins={secondaryPins}
            onChangeThemePreference={setThemePreference}
            onUpdateMedical={handleUpdateMedical}
            onUpdateTriage={handleUpdateTriage}
            onAddContact={handleAddContact}
            onRemoveContact={handleRemoveContact}
          />
        )}
      </main>

      {/* Mobile Material 3 Expressive Bottom Navigation Bar (height 64px) */}
      <nav
        aria-label="Navigation mobile"
        className="md:hidden fixed bottom-0 left-0 right-0 z-40 border-t backdrop-blur-md pb-safe"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--m3-surface-container) 94%, transparent)',
          borderColor: 'color-mix(in srgb, var(--m3-outline-variant) 55%, transparent)',
        }}
      >
        <div className="grid grid-cols-4 items-center h-16 px-2">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className="m3-spring flex flex-col items-center justify-center min-h-[48px] gap-0.5 cursor-pointer"
                style={{
                  color: active ? 'var(--m3-on-surface)' : 'var(--m3-on-surface-variant)',
                }}
              >
                <span
                  className="w-14 h-7 rounded-full flex items-center justify-center transition-colors"
                  style={{
                    backgroundColor: active ? 'var(--m3-primary-container)' : 'transparent',
                    color: active ? 'var(--m3-on-primary-container)' : 'currentColor',
                  }}
                >
                  <Icon className="w-[19px] h-[19px]" strokeWidth={active ? 2.5 : 2} aria-hidden="true" />
                </span>
                <span className={`text-[11px] leading-tight whitespace-nowrap ${active ? 'font-bold' : 'font-medium'}`}>
                  {item.shortLabel}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Service Action Sheet (Call, Silent Mode, SMS with GPS + Summary) */}
      <ServiceActionSheet
        region={region}
        serviceId={sheetService}
        position={position}
        secondaryPins={secondaryPins}
        triage={triage}
        medical={medical}
        connectionMode={connectionMode}
        onClose={() => setSheetService(null)}
        onStartSilentChat={(serviceId) => {
          setSelectedService(serviceId);
          setActiveTab('silent');
        }}
      />
    </div>
  );
}
