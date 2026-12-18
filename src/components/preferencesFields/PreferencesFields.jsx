import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import {
  COUNTRIES, CURRENCIES, SUPPORTED_LANGUAGES, countryName, currencyName, getCountry,
} from '../../constants/countries.js';
import { THEMES } from '../../constants/themeColors.js';
import styles from './PreferencesFields.module.css';

/**
 * Selectores de país, moneda principal, idioma y (si se pasa values.theme) tema.
 * Al cambiar de país se sugiere su moneda, pero se puede elegir otra.
 * @param {{country: string, currency: string, language: string}} values
 * @param {(values) => void} onChange
 */
export default function PreferencesFields({ values, onChange }) {
  const { t } = useTranslation();
  const lang = values.language;

  const countries = useMemo(
    () => [...COUNTRIES]
      .map(c => ({ ...c, name: countryName(c.code, lang) }))
      .sort((a, b) => a.name.localeCompare(b.name, lang)),
    [lang]
  );

  const handleCountry = (code) => {
    onChange({ ...values, country: code, currency: getCountry(code)?.currency ?? values.currency });
  };

  return (
    <div className={styles.fields}>
      <div>
        <label className={styles.label} htmlFor="pref-country">{t('onboarding.country')}</label>
        <select id="pref-country" className={styles.select} value={values.country} onChange={(e) => handleCountry(e.target.value)}>
          {countries.map(c => <option key={c.code} value={c.code}>{c.name}</option>)}
        </select>
      </div>
      <div>
        <label className={styles.label} htmlFor="pref-currency">{t('onboarding.currency')}</label>
        <select id="pref-currency" className={styles.select} value={values.currency} onChange={(e) => onChange({ ...values, currency: e.target.value })}>
          {CURRENCIES.map(code => <option key={code} value={code}>{code} — {currencyName(code, lang)}</option>)}
        </select>
      </div>
      <div>
        <label className={styles.label} htmlFor="pref-language">{t('onboarding.language')}</label>
        <select id="pref-language" className={styles.select} value={values.language} onChange={(e) => onChange({ ...values, language: e.target.value })}>
          {SUPPORTED_LANGUAGES.map(code => <option key={code} value={code}>{t(`languages.${code}`)}</option>)}
        </select>
      </div>
      {values.theme !== undefined && (
        <div>
          <label className={styles.label} htmlFor="pref-theme">{t('onboarding.theme')}</label>
          <select id="pref-theme" className={styles.select} value={values.theme} onChange={(e) => onChange({ ...values, theme: e.target.value })}>
            {THEMES.map(id => <option key={id} value={id}>{t(`themes.${id}`)}</option>)}
          </select>
        </div>
      )}
    </div>
  );
}
