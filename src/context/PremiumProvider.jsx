import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { PremiumContext } from './contexts.js';
import { useAuth } from '../hooks/useAuth.js';
import { connectPurchases, hasPremium, isStoreAvailable, listenToCustomerInfo } from '../services/purchases.js';

const DEV_KEY = 'moneyito:devPremium';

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
 * usuario edite sus propios documentos y podría activárselo gratis. La fuente de verdad es
 * RevenueCat, que valida las compras con Google Play (y App Store más adelante).
 *
 * En desarrollo (`npm run dev`) o en un build de prueba para el celular
 * (`npm run cap:sync:test`) también se puede simular Premium desde el perfil.
 */
export default function PremiumProvider({ children }) {
  const { currentUser } = useAuth();
  const userId = currentUser?.uid;
  const storeAvailable = isStoreAvailable();

  const [devPremium, setDevPremiumState] = useState(readDevFlag);
  // Estado de la tienda por usuario: así, al cambiar de cuenta, nunca se arrastra el del anterior.
  const [store, setStore] = useState({ userId: null, isPremium: false });

  const setDevPremium = useCallback((enabled) => {
    if (!CAN_SIMULATE) return;
    try { localStorage.setItem(DEV_KEY, enabled ? '1' : '0'); } catch { /* sin almacenamiento: solo en memoria */ }
    setDevPremiumState(enabled);
  }, []);

  useEffect(() => {
    if (!storeAvailable || !userId) return undefined;
    let cancelled = false;
    let stopListening = () => {};
    const update = (customerInfo) => {
      if (!cancelled) setStore({ userId, isPremium: hasPremium(customerInfo) });
    };
    connectPurchases(userId)
      .then(async (customerInfo) => {
        update(customerInfo);
        const stop = await listenToCustomerInfo(update);
        if (cancelled) stop(); else stopListening = stop;
      })
      .catch((error) => {
        // Sin conexión o sin configurar la tienda: queda en Free, la app sigue funcionando.
        console.warn('No se pudo consultar la suscripción:', error);
        if (!cancelled) setStore({ userId, isPremium: false });
      });
    return () => { cancelled = true; stopListening(); };
  }, [storeAvailable, userId]);

  /** Para después de una compra o restauración: muestra Premium sin esperar al aviso de la tienda. */
  const markPremium = useCallback((isPremium) => {
    if (userId) setStore({ userId, isPremium });
  }, [userId]);

  const storePremium = store.userId === userId && store.isPremium;
  const isLoading = storeAvailable && Boolean(userId) && store.userId !== userId;

  const value = useMemo(() => ({
    isPremium: storePremium || devPremium,
    isLoading,
    storeAvailable,
    markPremium,
    canSimulate: CAN_SIMULATE,
    devPremium,
    setDevPremium,
  }), [storePremium, devPremium, isLoading, storeAvailable, markPremium, setDevPremium]);

  return <PremiumContext.Provider value={value}>{children}</PremiumContext.Provider>;
}
