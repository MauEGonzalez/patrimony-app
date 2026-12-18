import React, { useCallback, useMemo, useState } from 'react';
import { PremiumContext } from './contexts.js';

const DEV_KEY = 'patrimony:devPremium';

// Simular Premium solo en desarrollo (npm run dev) o en builds de prueba para el celular
// (npm run cap:sync:test, que usa .env.test). NUNCA en lo que se publica.
const CAN_SIMULATE = import.meta.env.DEV || import.meta.env.VITE_ALLOW_PREMIUM_SIMULATION === 'true';

const readDevFlag = () => {
  if (!CAN_SIMULATE) return false;
  try { return localStorage.getItem(DEV_KEY) === '1'; } catch { return false; }
};

/**
 * Estado de la suscripción Premium.
 *
 * IMPORTANTE: el estado Premium NO se guarda en Firestore, porque las reglas permiten que cada
 * usuario edite sus propios documentos y podría activárselo gratis. La fuente de verdad va a ser
 * RevenueCat (fase 3), que valida las compras con Apple, Google y Stripe.
 *
 * Mientras tanto, en desarrollo (`npm run dev`) o en un build de prueba para el celular
 * (`npm run cap:sync:test`) se puede simular Premium desde el perfil.
 * En producción `isPremium` es false hasta conectar RevenueCat.
 */
export default function PremiumProvider({ children }) {
  const [devPremium, setDevPremiumState] = useState(readDevFlag);

  const setDevPremium = useCallback((enabled) => {
    if (!CAN_SIMULATE) return;
    try { localStorage.setItem(DEV_KEY, enabled ? '1' : '0'); } catch { /* sin almacenamiento: solo en memoria */ }
    setDevPremiumState(enabled);
  }, []);

  const value = useMemo(() => ({
    isPremium: devPremium,
    isLoading: false,
    canSimulate: CAN_SIMULATE,
    devPremium,
    setDevPremium,
  }), [devPremium, setDevPremium]);

  return <PremiumContext.Provider value={value}>{children}</PremiumContext.Provider>;
}
