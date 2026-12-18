import React, { useCallback, useEffect, useRef, useState } from 'react';
import { App } from '@capacitor/app';
import { useTranslation } from 'react-i18next';
import { useDeviceSettings } from '../../hooks/useDeviceSettings.js';
import { usePremium } from '../../hooks/usePremium.js';
import { authenticate } from '../../services/biometrics.js';
import { logout } from '../../services/session.js';
import Logo from '../logo/Logo.jsx';
import styles from './BiometricGate.module.css';

// Si la app estuvo en segundo plano más que esto, se vuelve a pedir la huella.
const RELOCK_AFTER_MS = 30 * 1000;

/**
 * (Premium, app móvil) Tapa la app con una pantalla de bloqueo hasta que el usuario
 * se identifica con huella / Face ID (o el PIN del teléfono).
 * Es una capa de privacidad: evita que alguien que agarra el teléfono desbloqueado vea tus finanzas.
 */
export default function BiometricGate({ children }) {
  const { t } = useTranslation();
  const { isPremium } = usePremium();
  const { isNative, biometricLock, loaded } = useDeviceSettings();
  const enabled = isNative && isPremium && biometricLock;

  const [locked, setLocked] = useState(true);
  const [busy, setBusy] = useState(false);
  const backgroundSince = useRef(null);

  const unlock = useCallback(async () => {
    setBusy(true);
    const ok = await authenticate({
      title: t('biometric.title'),
      reason: t('biometric.reason'),
      cancelTitle: t('common.cancel'),
    });
    setBusy(false);
    if (ok) setLocked(false);
  }, [t]);

  // Al abrir la app: pedir la huella automáticamente
  useEffect(() => {
    if (enabled && locked) unlock();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- solo al activarse
  }, [enabled]);

  // Al volver de segundo plano después de un rato: bloquear de nuevo
  useEffect(() => {
    if (!enabled) return undefined;
    const listener = App.addListener('appStateChange', ({ isActive }) => {
      if (!isActive) { backgroundSince.current = Date.now(); return; }
      if (backgroundSince.current && Date.now() - backgroundSince.current > RELOCK_AFTER_MS) {
        setLocked(true);
        unlock();
      }
      backgroundSince.current = null;
    });
    return () => { listener.then(l => l.remove()); };
  }, [enabled, unlock]);

  if (!isNative) return children;
  // Mientras se leen los ajustes del teléfono no mostramos nada, para no "filtrar" datos un instante.
  if (!loaded) return null;
  if (!enabled || !locked) return children;

  return (
    <div className={styles.lockScreen}>
      <div className={styles.icon} aria-hidden="true"><Logo size={96} /></div>
      <h1 className={styles.title}>{t('app.name')}</h1>
      <p className={styles.text}>{t('biometric.locked')}</p>
      <button type="button" className={styles.button} onClick={unlock} disabled={busy}>
        {t('biometric.unlock')}
      </button>
      <button type="button" className={styles.link} onClick={logout}>
        {t('nav.logout')}
      </button>
    </div>
  );
}
