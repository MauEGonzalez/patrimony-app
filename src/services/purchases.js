import { getPlatform, isNativeApp } from '../platform/native.js';

/**
 * Compras y suscripciones con RevenueCat (Google Play y, más adelante, App Store).
 *
 * RevenueCat valida cada compra con la tienda y dice si el usuario tiene el "entitlement"
 * Premium activo. Por eso Premium nunca se guarda en Firestore (ver PremiumProvider).
 *
 * Configuración (ver README → "Cobros con RevenueCat"):
 * - VITE_REVENUECAT_ANDROID_KEY: clave pública de la app de Android en RevenueCat (empieza con "goog_").
 * - VITE_REVENUECAT_IOS_KEY: clave pública de la app de iOS (empieza con "appl_"), para más adelante.
 * Son claves públicas: pueden ir en el código de la app sin riesgo.
 */

/** Identificador del entitlement en RevenueCat. Tiene que llamarse igual en el panel. */
export const ENTITLEMENT_ID = 'premium';

const API_KEYS = {
  android: import.meta.env.VITE_REVENUECAT_ANDROID_KEY,
  ios: import.meta.env.VITE_REVENUECAT_IOS_KEY,
};

const PURCHASE_CANCELLED = '1';

let pluginPromise = null;
let configuredFor = null;

/** El plugin se descarga recién cuando se usa (en la web no se usa nunca). */
const getPlugin = () => {
  pluginPromise ??= import('@revenuecat/purchases-capacitor').then(m => m.Purchases);
  return pluginPromise;
};

/** true si en este dispositivo se puede comprar: app nativa con su clave de RevenueCat. */
export const isStoreAvailable = () => isNativeApp() && Boolean(API_KEYS[getPlatform()]);

/** Premium activo según la información del cliente de RevenueCat. */
export const hasPremium = (customerInfo) => Boolean(customerInfo?.entitlements?.active?.[ENTITLEMENT_ID]);

/**
 * Conecta RevenueCat con el usuario de Firebase (su uid), para que la suscripción
 * quede asociada a la cuenta y no al teléfono.
 * @returns {Promise<import('@revenuecat/purchases-capacitor').CustomerInfo>}
 */
export const connectPurchases = async (userId) => {
  const Purchases = await getPlugin();
  if (configuredFor === null) {
    await Purchases.configure({ apiKey: API_KEYS[getPlatform()], appUserID: userId });
    configuredFor = userId;
  } else if (configuredFor !== userId) {
    await Purchases.logIn({ appUserID: userId });
    configuredFor = userId;
  }
  const { customerInfo } = await Purchases.getCustomerInfo();
  return customerInfo;
};

/** Avisa cada vez que cambia la suscripción (compra, renovación, vencimiento). Devuelve cómo dejar de escuchar. */
export const listenToCustomerInfo = async (onChange) => {
  const Purchases = await getPlugin();
  const callbackID = await Purchases.addCustomerInfoUpdateListener(onChange);
  return () => Purchases.removeCustomerInfoUpdateListener({ listenerToRemove: callbackID }).catch(() => {});
};

/**
 * Planes a la venta (mensual y anual) con el precio real de la tienda en la moneda del usuario.
 * @returns {Promise<Array<{ id: 'monthly'|'yearly', priceString: string, price: number, currency: string, pkg: object }>>}
 */
export const getPlans = async () => {
  const Purchases = await getPlugin();
  const offerings = await Purchases.getOfferings();
  const current = offerings.current;
  if (!current) return [];
  return [
    ['monthly', current.monthly],
    ['yearly', current.annual],
  ]
    .filter(([, pkg]) => pkg)
    .map(([id, pkg]) => ({
      id,
      priceString: pkg.product.priceString,
      price: pkg.product.price,
      currency: pkg.product.currencyCode,
      pkg,
    }));
};

/**
 * Abre la compra de la tienda.
 * @returns {Promise<{ cancelled: true } | { cancelled: false, isPremium: boolean }>}
 */
export const buyPlan = async (plan) => {
  const Purchases = await getPlugin();
  try {
    const { customerInfo } = await Purchases.purchasePackage({ aPackage: plan.pkg });
    return { cancelled: false, isPremium: hasPremium(customerInfo) };
  } catch (error) {
    if (error?.code === PURCHASE_CANCELLED || error?.userCancelled) return { cancelled: true };
    throw error;
  }
};

/** Recupera una suscripción comprada antes (por ejemplo, al cambiar de teléfono). */
export const restorePurchases = async () => {
  const Purchases = await getPlugin();
  const { customerInfo } = await Purchases.restorePurchases();
  return hasPremium(customerInfo);
};

/** Desconecta al usuario de RevenueCat al cerrar sesión o borrar la cuenta. */
export const logOutPurchases = async () => {
  if (configuredFor === null) return;
  const Purchases = await getPlugin();
  try {
    await Purchases.logOut();
  } catch {
    // Si RevenueCat ya estaba en modo anónimo, logOut falla: no importa.
  }
  configuredFor = null;
};

/** Página de la tienda para cancelar o cambiar la suscripción. */
export const getManageSubscriptionUrl = () => (getPlatform() === 'ios'
  ? 'https://apps.apple.com/account/subscriptions'
  : 'https://play.google.com/store/account/subscriptions?package=com.maurogonzalez.moneyito');
