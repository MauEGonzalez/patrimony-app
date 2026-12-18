import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { DEVICE_PREFS, getBoolPref, setBoolPref } from '../platform/devicePreferences.js';
import { isNativeApp } from '../platform/native.js';
import { DeviceSettingsContext } from './contexts.js';

/** Ajustes de este teléfono: avisos de vencimiento y bloqueo con huella (solo app móvil). */
export default function DeviceSettingsProvider({ children }) {
  const [settings, setSettings] = useState({ debtReminders: false, biometricLock: false, loaded: false });

  useEffect(() => {
    let cancelled = false;
    Promise.all([getBoolPref(DEVICE_PREFS.debtReminders), getBoolPref(DEVICE_PREFS.biometricLock)])
      .then(([debtReminders, biometricLock]) => {
        if (!cancelled) setSettings({ debtReminders, biometricLock, loaded: true });
      });
    return () => { cancelled = true; };
  }, []);

  const update = useCallback(async (name, enabled) => {
    await setBoolPref(DEVICE_PREFS[name], enabled);
    setSettings(prev => ({ ...prev, [name]: enabled }));
  }, []);

  const value = useMemo(() => ({
    ...settings,
    isNative: isNativeApp(),
    setDebtReminders: (enabled) => update('debtReminders', enabled),
    setBiometricLock: (enabled) => update('biometricLock', enabled),
  }), [settings, update]);

  return <DeviceSettingsContext.Provider value={value}>{children}</DeviceSettingsContext.Provider>;
}
