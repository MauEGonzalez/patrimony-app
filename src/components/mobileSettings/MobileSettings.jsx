import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { usePremium } from '../../hooks/usePremium.js';
import { useDeviceSettings } from '../../hooks/useDeviceSettings.js';
import { requestNotificationPermission, sendTestNotification } from '../../services/debtReminders.js';
import { authenticate, canUseBiometrics } from '../../services/biometrics.js';
import { showErrorAlert, showSuccessAlert } from '../../utils/alerts.js';
import styles from './MobileSettings.module.css';

/** (Solo app móvil) Avisos de vencimiento y bloqueo con huella. Ambos son Premium. */
export default function MobileSettings() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { isPremium, canSimulate } = usePremium();
  const { isNative, debtReminders, biometricLock, setDebtReminders, setBiometricLock } = useDeviceSettings();
  const [busy, setBusy] = useState(false);

  if (!isNative) return null;

  const guard = async (fn) => {
    if (!isPremium) { navigate('/premium'); return; }
    setBusy(true);
    try { await fn(); } finally { setBusy(false); }
  };

  const toggleReminders = (enabled) => guard(async () => {
    if (enabled && !(await requestNotificationPermission())) {
      showErrorAlert(t('profile.debtReminders'), t('profile.notificationsDenied'));
      return;
    }
    await setDebtReminders(enabled);
    if (enabled) showSuccessAlert(t('profile.debtRemindersOn'));
  });

  const toggleBiometric = (enabled) => guard(async () => {
    if (enabled) {
      if (!(await canUseBiometrics())) {
        showErrorAlert(t('profile.biometricLock'), t('profile.biometricUnavailable'));
        return;
      }
      // Confirmamos que funciona antes de activarlo, para no dejar a nadie afuera de la app.
      const ok = await authenticate({ title: t('biometric.title'), reason: t('biometric.confirm'), cancelTitle: t('common.cancel') });
      if (!ok) return;
    }
    await setBiometricLock(enabled);
  });

  // Solo en builds de prueba (mismo criterio que "Simular Premium"): nunca en la versión publicada.
  const handleTestNotification = async () => {
    setBusy(true);
    try {
      if (!(await requestNotificationPermission())) {
        showErrorAlert(t('profile.debtReminders'), t('profile.notificationsDenied'));
        return;
      }
      await sendTestNotification(t('reminders.testTitle'), t('reminders.testBody'));
      showSuccessAlert(t('profile.testNotificationSent'));
    } catch (error) {
      console.error(error);
      showErrorAlert(t('profile.debtReminders'), t('alerts.operationErrorText'));
    } finally {
      setBusy(false);
    }
  };

  const rows = [
    { id: 'reminders', label: t('profile.debtReminders'), hint: t('profile.debtRemindersHint'), checked: isPremium && debtReminders, onChange: toggleReminders },
    { id: 'biometric', label: t('profile.biometricLock'), hint: t('profile.biometricLockHint'), checked: isPremium && biometricLock, onChange: toggleBiometric },
  ];

  return (
    <section className={styles.section}>
      <h2 className={styles.title}>{t('profile.mobileTitle')}</h2>
      {rows.map(row => (
        <label key={row.id} className={styles.row}>
          <span className={styles.text}>
            <span className={styles.label}>
              {row.label}
              {!isPremium && <span className={styles.badge}>{t('premium.badge')}</span>}
            </span>
            <span className={styles.hint}>{row.hint}</span>
          </span>
          <input
            type="checkbox"
            role="switch"
            className={styles.switch}
            checked={row.checked}
            disabled={busy}
            onChange={(e) => row.onChange(e.target.checked)}
          />
        </label>
      ))}
      {canSimulate && (
        <button type="button" className={styles.testButton} onClick={handleTestNotification} disabled={busy}>
          {t('profile.testNotification')}
        </button>
      )}
    </section>
  );
}
