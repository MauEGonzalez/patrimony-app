import React, { useCallback, useEffect, useMemo, useState } from 'react';
import i18n from '../i18n/index.js';
import { useAuth } from '../hooks/useAuth.js';
import { subscribeToProfile, saveProfile as saveProfileDoc } from '../services/firestoreService.js';
import { buildLocale, DEFAULT_PROFILE } from '../constants/countries.js';
import { formatCurrency, formatDate } from '../utils/helpers.js';
import { ProfileContext } from './contexts.js';

/**
 * Perfil del usuario (users/{uid}): país, moneda principal e idioma.
 * Expone formateadores ya configurados (`formatMoney`, `formatDate`) para que los
 * componentes no tengan que saber cuál es la moneda ni el locale.
 */
export default function ProfileProvider({ children }) {
  const { currentUser } = useAuth();
  const userId = currentUser?.uid;

  const [profile, setProfile] = useState(null);
  const [loadedFor, setLoadedFor] = useState(null); // uid cuyo perfil ya llegó de Firestore

  useEffect(() => {
    if (!userId) return undefined;
    return subscribeToProfile(
      userId,
      (data) => { setProfile(data); setLoadedFor(userId); },
      (error) => { console.error('Error leyendo el perfil:', error); setLoadedFor(userId); }
    );
  }, [userId]);

  const activeProfile = userId && loadedFor === userId ? profile : null;
  const profileLoading = Boolean(userId) && loadedFor !== userId;
  // Usuario logueado sin país/moneda configurados (recién registrado o de la versión anterior)
  const needsOnboarding = Boolean(userId) && !profileLoading && !activeProfile?.currency;

  const settings = { ...DEFAULT_PROFILE, ...(activeProfile || {}) };
  const language = activeProfile?.language || i18n.resolvedLanguage || DEFAULT_PROFILE.language;
  const locale = buildLocale(language, settings.country);

  // Aplica el idioma guardado SOLO cuando cambia en el perfil. (Si dependiera también del idioma
  // actual, revertiría la vista previa que se hace al elegir otro idioma en el perfil.)
  const profileLanguage = activeProfile?.language;
  useEffect(() => {
    if (profileLanguage) i18n.changeLanguage(profileLanguage);
  }, [profileLanguage]);

  const saveProfile = useCallback(
    (data) => saveProfileDoc(userId, data),
    [userId]
  );

  const value = useMemo(() => ({
    profile: activeProfile,
    profileLoading,
    needsOnboarding,
    country: settings.country,
    currency: settings.currency,
    language,
    locale,
    saveProfile,
    formatMoney: (amount, currency = settings.currency) => formatCurrency(amount, currency, locale),
    formatDate: (iso) => formatDate(iso, locale),
    formatNumber: (value) => new Intl.NumberFormat(locale, { maximumFractionDigits: 4 }).format(value),
  }), [activeProfile, profileLoading, needsOnboarding, settings.country, settings.currency, language, locale, saveProfile]);

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}
