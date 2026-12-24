import { useState } from 'react';
import {
  Check,
  Download,
  HeartPulse,
  MessageSquare,
  Moon,
  Phone,
  Plus,
  Shield,
  Smartphone,
  Sun,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import type {
  EmergencyContact,
  GeoPosition,
  MedicalProfile,
  RegionConfig,
  SecondaryPin,
  ThemePreference,
  TriageState,
} from '../types/emergency';
import { buildSmsHref, buildTelHref, formatCoords } from '../utils/alertPayload';

interface MedicalContactsViewProps {
  region: RegionConfig;
  themePreference: ThemePreference;
  medical: MedicalProfile;
  contacts: EmergencyContact[];
  triage: TriageState;
  position: GeoPosition;
  secondaryPins: SecondaryPin[];
  onChangeThemePreference: (pref: ThemePreference) => void;
  onUpdateMedical: (patch: Partial<MedicalProfile>) => void;
  onUpdateTriage: (patch: Partial<TriageState>) => void;
  onAddContact: (contact: Omit<EmergencyContact, 'id'>) => void;
  onRemoveContact: (id: string) => void;
}

const BLOOD_TYPES = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

export function MedicalContactsView({
  region,
  themePreference,
  medical,
  contacts,
  triage,
  position,
  secondaryPins,
  onChangeThemePreference,
  onUpdateMedical,
  onUpdateTriage,
  onAddContact,
  onRemoveContact,
}: MedicalContactsViewProps) {
  const [name, setName] = useState('');
  const [relation, setRelation] = useState('');
  const [phone, setPhone] = useState('');
  const [savedNotice, setSavedNotice] = useState(false);
  const { isInstallable, isInstalled, install } = usePWAInstall();

  const handleAddContact = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    onAddContact({
      name: name.trim(),
      relation: relation.trim() || 'Proche',
      phone: phone.trim(),
      autoNotify: true,
    });
    setName('');
    setRelation('');
    setPhone('');
    setSavedNotice(true);
    window.setTimeout(() => setSavedNotice(false), 1800);
  };

  const contactAlertMessage = [
    'ALERTE : J’ai déclenché une demande de secours.',
    `Ma position GPS : ${formatCoords(position.lat, position.lng)}`,
    position.addressLabel ? `Lieu : ${position.addressLabel}` : '',
    secondaryPins.length > 0
      ? `Repère secondaire : ${formatCoords(secondaryPins[0].lat, secondaryPins[0].lng)}`
      : '',
  ]
    .filter(Boolean)
    .join('\n');

  const handleDownloadComposeBlueprint = () => {
    const code = `package bj.alerte112.expressive

// Ébauche Jetpack Compose — Material 3 Expressive (Android · Bénin)
// Numéros officiels ARCEP Bénin : Police (117), Pompiers (118), SAMU (112),
// Assistance sociale (138), Sécurité publique (166).

import android.os.Build
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp

@OptIn(ExperimentalMaterial3ExpressiveApi::class)
@Composable
fun EmergencyHomeScreen(
    onSilentMode: () -> Unit,
    onCallService: (String) -> Unit
) {
    // Suit automatiquement le thème du téléphone (clair/sombre + Material You Android 12+)
    val darkTheme = isSystemInDarkTheme()
    val context = LocalContext.current
    val colorScheme = when {
        Build.VERSION.SDK_INT >= Build.VERSION_CODES.S && darkTheme -> dynamicDarkColorScheme(context)
        Build.VERSION.SDK_INT >= Build.VERSION_CODES.S -> dynamicLightColorScheme(context)
        darkTheme -> darkColorScheme()
        else -> expressiveLightColorScheme()
    }

    MaterialExpressiveTheme(colorScheme = colorScheme) {
        Column(
            modifier = Modifier.fillMaxSize().padding(16.dp),
            verticalArrangement = Arrangement.spacedBy(16.dp)
        ) {
            Surface(
                shape = RoundedCornerShape(32.dp),
                color = MaterialTheme.colorScheme.primaryContainer,
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(Modifier.padding(24.dp), verticalArrangement = Arrangement.spacedBy(12.dp)) {
                    Text(
                        text = "Besoin d'aide sans faire de bruit ?",
                        style = MaterialTheme.typography.headlineMediumEmphasized
                    )
                    Button(
                        onClick = onSilentMode,
                        shapes = ButtonDefaults.shapes(),
                        modifier = Modifier.fillMaxWidth().height(56.dp)
                    ) {
                        Text("Je ne peux pas parler")
                    }
                }
            }

            // Grille 2x2 des services d'urgence du Bénin
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                ServiceTile("Police Républicaine", "${region.services.police.number}", Modifier.weight(1f)) {
                    onCallService("${region.services.police.number}")
                }
                ServiceTile("Sapeurs-Pompiers", "${region.services.fire.number}", Modifier.weight(1f)) {
                    onCallService("${region.services.fire.number}")
                }
            }
            Row(Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                ServiceTile("SAMU Bénin", "${region.services.medical.number}", Modifier.weight(1f)) {
                    onCallService("${region.services.medical.number}")
                }
                ServiceTile("Écoute & Détresse", "${region.services.mental.number}", Modifier.weight(1f)) {
                    onCallService("${region.services.mental.number}")
                }
            }
        }
    }
}

@Composable
private fun ServiceTile(label: String, number: String, modifier: Modifier, onClick: () -> Unit) {
    ElevatedCard(
        onClick = onClick,
        shape = RoundedCornerShape(28.dp),
        modifier = modifier.height(148.dp)
    ) {
        Column(
            modifier = Modifier.fillMaxSize().padding(18.dp),
            verticalArrangement = Arrangement.SpaceBetween
        ) {
            Text(text = number, style = MaterialTheme.typography.titleLarge)
            Text(text = label, style = MaterialTheme.typography.titleMedium)
        }
    }
}
`;
    const blob = new Blob([code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'EmergencyHomeScreen.kt';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6 animate-fade-up">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Offline Medical ID */}
        <section
          className="lg:col-span-7 rounded-[2rem] p-5 sm:p-6 space-y-5"
          style={{ backgroundColor: 'var(--m3-surface-container-low)' }}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div
                className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--m3-medical-container)',
                  color: 'var(--m3-medical-on-container)',
                }}
              >
                <HeartPulse className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h1 className="font-display text-lg sm:text-xl font-bold tracking-tight">
                  Fiche médicale d’urgence
                </h1>
                <p className="text-xs mt-0.5" style={{ color: 'var(--m3-on-surface-variant)' }}>
                  Enregistrée localement sur cet appareil pour rester accessible hors ligne
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onUpdateTriage({ shareMedicalId: !triage.shareMedicalId })}
              className="m3-spring min-h-[40px] px-3.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer border"
              style={
                triage.shareMedicalId
                  ? {
                      backgroundColor: 'var(--m3-mental-container)',
                      color: 'var(--m3-mental-on-container)',
                      borderColor: 'transparent',
                    }
                  : {
                      backgroundColor: 'var(--m3-surface-container-lowest)',
                      color: 'var(--m3-on-surface-variant)',
                      borderColor: 'var(--m3-outline-variant)',
                    }
              }
            >
              {triage.shareMedicalId && <Check className="w-3.5 h-3.5" aria-hidden="true" />}
              <span>{triage.shareMedicalId ? 'Jointe aux alertes' : 'Non jointe'}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="med-name" className="block text-xs font-semibold" style={{ color: 'var(--m3-on-surface-variant)' }}>
                Nom complet
              </label>
              <input
                id="med-name"
                type="text"
                value={medical.fullName}
                onChange={(e) => onUpdateMedical({ fullName: e.target.value })}
                placeholder="Ex : Amina Dossou"
                className="w-full min-h-[46px] px-4 rounded-2xl text-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--m3-primary)]"
                style={{ backgroundColor: 'var(--m3-surface-container-lowest)', color: 'var(--m3-on-surface)' }}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="med-birth" className="block text-xs font-semibold" style={{ color: 'var(--m3-on-surface-variant)' }}>
                Année de naissance
              </label>
              <input
                id="med-birth"
                type="text"
                inputMode="numeric"
                value={medical.birthYear}
                onChange={(e) => onUpdateMedical({ birthYear: e.target.value })}
                placeholder="Ex : 1994"
                className="w-full min-h-[46px] px-4 rounded-2xl text-sm font-mono tabular-nums outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--m3-primary)]"
                style={{ backgroundColor: 'var(--m3-surface-container-lowest)', color: 'var(--m3-on-surface)' }}
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-xs font-semibold" style={{ color: 'var(--m3-on-surface-variant)' }}>
              Groupe sanguin
            </div>
            <div className="flex flex-wrap gap-1.5">
              {BLOOD_TYPES.map((type) => {
                const active = medical.bloodType === type;
                return (
                  <button
                    key={type}
                    type="button"
                    onClick={() => onUpdateMedical({ bloodType: active ? '' : type })}
                    className="m3-spring min-h-[40px] min-w-[52px] px-3 rounded-xl text-xs font-mono font-bold cursor-pointer border"
                    style={
                      active
                        ? {
                            backgroundColor: 'var(--m3-primary)',
                            color: 'var(--m3-on-primary)',
                            borderColor: 'transparent',
                          }
                        : {
                            backgroundColor: 'var(--m3-surface-container-lowest)',
                            color: 'var(--m3-on-surface)',
                            borderColor: 'var(--m3-outline-variant)',
                          }
                    }
                  >
                    {type}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label htmlFor="med-allergies" className="block text-xs font-semibold" style={{ color: 'var(--m3-on-surface-variant)' }}>
                Allergies connues
              </label>
              <input
                id="med-allergies"
                type="text"
                value={medical.allergies}
                onChange={(e) => onUpdateMedical({ allergies: e.target.value })}
                placeholder="Ex : Pénicilline, arachides…"
                className="w-full min-h-[46px] px-4 rounded-2xl text-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--m3-primary)]"
                style={{ backgroundColor: 'var(--m3-surface-container-lowest)', color: 'var(--m3-on-surface)' }}
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="med-conditions" className="block text-xs font-semibold" style={{ color: 'var(--m3-on-surface-variant)' }}>
                Conditions / Antécédents
              </label>
              <input
                id="med-conditions"
                type="text"
                value={medical.conditions}
                onChange={(e) => onUpdateMedical({ conditions: e.target.value })}
                placeholder="Ex : Asthme, diabète type 1…"
                className="w-full min-h-[46px] px-4 rounded-2xl text-sm outline-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--m3-primary)]"
                style={{ backgroundColor: 'var(--m3-surface-container-lowest)', color: 'var(--m3-on-surface)' }}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="med-notes" className="block text-xs font-semibold" style={{ color: 'var(--m3-on-surface-variant)' }}>
              Traitements ou notes utiles aux secouristes
            </label>
            <textarea
              id="med-notes"
              rows={2}
              value={medical.medications}
              onChange={(e) => onUpdateMedical({ medications: e.target.value })}
              placeholder="Ex : Ventoline dans la poche gauche, porte des lentilles…"
              className="w-full p-4 rounded-2xl text-sm outline-none resize-none focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[var(--m3-primary)]"
              style={{ backgroundColor: 'var(--m3-surface-container-lowest)', color: 'var(--m3-on-surface)' }}
            />
          </div>
        </section>

        {/* Right: Trusted Contacts + Country Selector + Compose Blueprint */}
        <aside className="lg:col-span-5 space-y-4">
          {/* Emergency Contacts */}
          <div
            className="rounded-[2rem] p-5 space-y-4"
            style={{ backgroundColor: 'var(--m3-surface-container-low)' }}
          >
            <div className="flex items-center gap-2.5">
              <UserPlus className="w-5 h-5" style={{ color: 'var(--m3-primary)' }} aria-hidden="true" />
              <h2 className="font-display text-base font-bold">Contacts de confiance</h2>
            </div>

            {contacts.length > 0 ? (
              <div className="space-y-2.5">
                {contacts.map((contact) => (
                  <div
                    key={contact.id}
                    className="p-3.5 rounded-2xl flex items-center justify-between gap-2"
                    style={{ backgroundColor: 'var(--m3-surface-container-lowest)' }}
                  >
                    <div className="min-w-0">
                      <div className="font-display font-bold text-sm truncate">{contact.name}</div>
                      <div className="text-xs truncate" style={{ color: 'var(--m3-on-surface-variant)' }}>
                        {contact.relation} · <span className="font-mono tabular-nums">{contact.phone}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <a
                        href={buildTelHref(contact.phone)}
                        aria-label={`Appeler ${contact.name}`}
                        className="m3-spring w-9 h-9 rounded-xl flex items-center justify-center"
                        style={{
                          backgroundColor: 'var(--m3-mental-container)',
                          color: 'var(--m3-mental-on-container)',
                        }}
                      >
                        <Phone className="w-4 h-4" aria-hidden="true" />
                      </a>
                      <a
                        href={buildSmsHref(contact.phone, contactAlertMessage)}
                        aria-label={`Envoyer la position à ${contact.name}`}
                        className="m3-spring w-9 h-9 rounded-xl flex items-center justify-center"
                        style={{
                          backgroundColor: 'var(--m3-police-container)',
                          color: 'var(--m3-police-on-container)',
                        }}
                      >
                        <MessageSquare className="w-4 h-4" aria-hidden="true" />
                      </a>
                      <button
                        type="button"
                        onClick={() => onRemoveContact(contact.id)}
                        aria-label={`Supprimer ${contact.name}`}
                        className="m3-spring w-9 h-9 rounded-xl flex items-center justify-center cursor-pointer"
                        style={{ color: 'var(--m3-on-surface-variant)' }}
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs leading-relaxed" style={{ color: 'var(--m3-on-surface-variant)' }}>
                Ajoute un ou plusieurs proches pour leur envoyer ta position GPS d’un simple geste.
              </p>
            )}

            <form onSubmit={handleAddContact} className="space-y-2.5 pt-2 border-t border-[var(--m3-outline-variant)]/50">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Prénom / Nom"
                  required
                  className="min-h-[42px] px-3.5 rounded-xl text-sm outline-none"
                  style={{ backgroundColor: 'var(--m3-surface-container-lowest)', color: 'var(--m3-on-surface)' }}
                />
                <input
                  type="text"
                  value={relation}
                  onChange={(e) => setRelation(e.target.value)}
                  placeholder="Lien (ex : Maman)"
                  className="min-h-[42px] px-3.5 rounded-xl text-sm outline-none"
                  style={{ backgroundColor: 'var(--m3-surface-container-lowest)', color: 'var(--m3-on-surface)' }}
                />
              </div>
              <div className="flex gap-2">
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+229 01 97 00 00 00"
                  required
                  className="flex-1 min-h-[42px] px-3.5 rounded-xl text-sm font-mono tabular-nums outline-none"
                  style={{ backgroundColor: 'var(--m3-surface-container-lowest)', color: 'var(--m3-on-surface)' }}
                />
                <button
                  type="submit"
                  className="m3-spring min-h-[42px] px-4 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
                  style={{
                    backgroundColor: 'var(--m3-primary)',
                    color: 'var(--m3-on-primary)',
                  }}
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Ajouter</span>
                </button>
              </div>
              {savedNotice && (
                <div className="text-xs font-semibold" style={{ color: 'var(--m3-mental)' }}>
                  Contact enregistré localement.
                </div>
              )}
            </form>
          </div>

          {/* App Theme Selector (defaults to Phone / OS theme) */}
          <div
            className="rounded-[2rem] p-5 space-y-3"
            style={{ backgroundColor: 'var(--m3-surface-container-low)' }}
          >
            <div>
              <h2 className="font-display text-sm font-bold">Apparence</h2>
              <p className="text-xs mt-0.5" style={{ color: 'var(--m3-on-surface-variant)' }}>
                Par défaut, l’application suit automatiquement le thème clair ou sombre de ton téléphone.
              </p>
            </div>
            <div
              className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl"
              style={{ backgroundColor: 'var(--m3-surface-container-high)' }}
            >
              {(
                [
                  { id: 'system', label: 'Téléphone', icon: Smartphone },
                  { id: 'light', label: 'Clair', icon: Sun },
                  { id: 'dark', label: 'Sombre', icon: Moon },
                ] as const
              ).map((opt) => {
                const Icon = opt.icon;
                const active = themePreference === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeThemePreference(opt.id)}
                    className="m3-spring min-h-[42px] px-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 whitespace-nowrap cursor-pointer"
                    style={{
                      backgroundColor: active ? 'var(--m3-surface-container-lowest)' : 'transparent',
                      color: active ? 'var(--m3-on-surface)' : 'var(--m3-on-surface-variant)',
                    }}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Official Benin Additional Emergency Numbers */}
          <div
            className="rounded-[2rem] p-5 space-y-3"
            style={{ backgroundColor: 'var(--m3-surface-container-low)' }}
          >
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4" style={{ color: 'var(--m3-primary)' }} aria-hidden="true" />
              <h2 className="font-display text-sm font-bold">Autres numéros officiels du Bénin</h2>
            </div>
            <div className="space-y-2">
              {region.additionalLines.map((line) => (
                <a
                  key={line.number}
                  href={buildTelHref(line.number)}
                  className="m3-spring p-3.5 rounded-2xl flex items-center justify-between gap-3"
                  style={{ backgroundColor: 'var(--m3-surface-container-lowest)' }}
                >
                  <div className="min-w-0">
                    <div className="font-display font-bold text-xs sm:text-sm truncate">
                      {line.label}
                    </div>
                    <div className="text-[11px] mt-0.5 leading-snug" style={{ color: 'var(--m3-on-surface-variant)' }}>
                      {line.description}
                    </div>
                  </div>
                  <span
                    className="font-mono text-base font-bold tabular-nums shrink-0 px-3 py-1.5 rounded-xl"
                    style={{
                      backgroundColor: 'var(--m3-primary-container)',
                      color: 'var(--m3-on-primary-container)',
                    }}
                  >
                    {line.number}
                  </span>
                </a>
              ))}
            </div>
          </div>

          {/* Pixel 8 / Android Install Card */}
          {!isInstalled && (
            <div
              className="rounded-[2rem] p-5 space-y-3"
              style={{
                backgroundColor: 'var(--m3-primary-container)',
                color: 'var(--m3-on-primary-container)',
              }}
            >
              <div>
                <h2 className="font-display text-sm font-bold">
                  Installer sur Pixel 8 / Android
                </h2>
                <p className="text-xs mt-1 leading-relaxed opacity-85">
                  {isInstallable
                    ? 'Ajoute Alerte 112 directement sur ton écran d’accueil pour un accès instantané, même hors ligne.'
                    : 'Ouvre le lien publié dans Chrome sur ton Pixel 8, puis touche « Installer l’application » dans le menu ⋮.'}
                </p>
              </div>
              {isInstallable && (
                <button
                  type="button"
                  onClick={install}
                  className="m3-spring min-h-[44px] w-full px-4 rounded-2xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--m3-primary)',
                    color: 'var(--m3-on-primary)',
                  }}
                >
                  <Download className="w-4 h-4" aria-hidden="true" />
                  <span>Installer l’application</span>
                </button>
              )}
            </div>
          )}

          {/* Android Studio Jetpack Compose Material 3 Expressive Export */}
          <div
            className="rounded-[2rem] p-5 flex items-center justify-between gap-3"
            style={{ backgroundColor: 'var(--m3-surface-container-low)' }}
          >
            <div className="min-w-0">
              <h2 className="font-display text-sm font-bold">Base Android (Jetpack Compose)</h2>
              <p className="text-xs mt-0.5 leading-relaxed" style={{ color: 'var(--m3-on-surface-variant)' }}>
                Télécharge le squelette Kotlin Material 3 Expressive prêt pour Android Studio.
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadComposeBlueprint}
              className="m3-spring min-h-[44px] px-4 rounded-2xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              style={{
                backgroundColor: 'var(--m3-surface-container-highest)',
                color: 'var(--m3-on-surface)',
              }}
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>.kt</span>
            </button>
          </div>
        </aside>
      </div>
    </div>
  );
}
