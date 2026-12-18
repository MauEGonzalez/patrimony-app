import React, { useEffect, useMemo, useState } from 'react';
import { SystemBars, SystemBarsStyle } from '@capacitor/core';
import { useProfile } from '../hooks/useProfile.js';
import { isNativeApp } from '../platform/native.js';
import { THEME_COLORS, THEME_STORAGE_KEY } from '../constants/themeColors.js';
import { ThemeContext } from './contexts.js';

const darkQuery = () => (typeof window !== 'undefined' && window.matchMedia
  ? window.matchMedia('(prefers-color-scheme: dark)')
  : null);

const readStoredPreference = () => {
  try { return localStorage.getItem(THEME_STORAGE_KEY) || 'system'; } catch { return 'system'; }
};

/**
 * Tema claro / oscuro.
 * - La preferencia (Sistema / Claro / Oscuro) se guarda en el perfil, así es la misma en todos los dispositivos.
 * - También se copia en localStorage para pintar el tema correcto antes de cargar (ver index.html) y en el login.
 * - "Sistema" sigue la configuración del teléfono o la compu y cambia sola si el usuario la cambia.
 */
export default function ThemeProvider({ children }) {
  const { profile } = useProfile();
  const preference = profile?.theme || readStoredPreference();
  const [systemDark, setSystemDark] = useState(() => darkQuery()?.matches ?? false);

  useEffect(() => {
    const query = darkQuery();
    if (!query) return undefined;
    const onChange = (e) => setSystemDark(e.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  const resolved = preference === 'system' ? (systemDark ? 'dark' : 'light') : preference;

  useEffect(() => {
    document.documentElement.dataset.theme = resolved;
    try { localStorage.setItem(THEME_STORAGE_KEY, preference); } catch { /* sin almacenamiento */ }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', resolved === 'dark' ? '#0E1512' : '#F3F8F4');
    if (isNativeApp()) {
      // Íconos de la barra de estado: claros sobre fondo oscuro y viceversa
      SystemBars.setStyle({ style: resolved === 'dark' ? SystemBarsStyle.Dark : SystemBarsStyle.Light }).catch(() => {});
    }
  }, [resolved, preference]);

  const value = useMemo(() => ({
    preference,
    resolved,
    colors: THEME_COLORS[resolved],
  }), [preference, resolved]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
