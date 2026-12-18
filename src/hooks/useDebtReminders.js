import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useFinanceData } from './useFinanceData.js';
import { usePremium } from './usePremium.js';
import { useProfile } from './useProfile.js';
import { useDeviceSettings } from './useDeviceSettings.js';
import { cancelDebtReminders, syncDebtReminders } from '../services/debtReminders.js';

const DEBOUNCE_MS = 1500;

/**
 * (Premium, app móvil) Mantiene los avisos de vencimiento sincronizados con las deudas:
 * cada vez que se agrega, edita, paga o borra una deuda, se reprograman.
 */
export const useDebtReminders = () => {
  const { t } = useTranslation();
  const { debts, loaded } = useFinanceData();
  const { isPremium } = usePremium();
  const { formatMoney } = useProfile();
  const { isNative, debtReminders, loaded: settingsLoaded } = useDeviceSettings();

  const active = isNative && settingsLoaded && isPremium && debtReminders;

  useEffect(() => {
    if (!isNative || !settingsLoaded) return undefined;
    if (!active) {
      cancelDebtReminders().catch(error => console.error('No se pudieron cancelar los avisos:', error));
      return undefined;
    }
    if (!loaded.debts) return undefined;
    const timer = setTimeout(() => {
      syncDebtReminders(debts, t, formatMoney).catch(error => console.error('No se pudieron programar los avisos:', error));
    }, DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [active, isNative, settingsLoaded, loaded.debts, debts, t, formatMoney]);
};
