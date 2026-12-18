import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useProfile } from '../../hooks/useProfile.js';
import { getCountry, guessCountry, DEFAULT_PROFILE } from '../../constants/countries.js';
import { showOperationError } from '../../utils/alerts.js';
import PreferencesFields from '../../components/preferencesFields/PreferencesFields.jsx';
import styles from './OnboardingPage.module.css';

/** Primer paso después de registrarse (o para cuentas de la versión anterior): país, moneda e idioma. */
export default function OnboardingPage() {
  const { t, i18n } = useTranslation();
  const { saveProfile } = useProfile();
  const [saving, setSaving] = useState(false);
  const [values, setValues] = useState(() => {
    const country = guessCountry(navigator.language) ?? DEFAULT_PROFILE.country;
    return {
      country,
      currency: getCountry(country).currency,
      language: i18n.resolvedLanguage || DEFAULT_PROFILE.language,
    };
  });

  const handleChange = (next) => {
    if (next.language !== values.language) i18n.changeLanguage(next.language);
    setValues(next);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveProfile({ ...values, createdAt: new Date() });
      // No hace falta navegar: al guardarse el perfil, la app muestra el Dashboard sola.
    } catch (error) {
      showOperationError(error);
      setSaving(false);
    }
  };

  return (
    <div className={styles.page}>
      <form className={styles.card} onSubmit={handleSubmit}>
        <h1 className={styles.title}>{t('onboarding.title')}</h1>
        <p className={styles.subtitle}>{t('onboarding.subtitle')}</p>
        <PreferencesFields values={values} onChange={handleChange} />
        <button type="submit" className={styles.button} disabled={saving}>
          {saving ? t('common.saving') : t('onboarding.continue')}
        </button>
      </form>
    </div>
  );
}
