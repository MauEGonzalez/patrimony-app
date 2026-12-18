import { Preferences } from '@capacitor/preferences';

// Preferencias de ESTE dispositivo (no de la cuenta): avisos y bloqueo con huella.
// En la app nativa usa almacenamiento del sistema (más confiable que localStorage);
// en la web, Preferences usa localStorage.

export const DEVICE_PREFS = {
  debtReminders: 'patrimony.debtReminders',
  biometricLock: 'patrimony.biometricLock',
};

export const getBoolPref = async (key) => {
  try {
    const { value } = await Preferences.get({ key });
    return value === '1';
  } catch {
    return false;
  }
};

export const setBoolPref = (key, enabled) => Preferences.set({ key, value: enabled ? '1' : '0' });

export const clearDevicePrefs = () => Promise.all(Object.values(DEVICE_PREFS).map(key => Preferences.remove({ key })));
