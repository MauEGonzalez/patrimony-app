// Precios de referencia de Premium (en USD). Los precios reales por país los van a
// mostrar las stores / RevenueCat cuando se conecten los pagos (fase 3).
export const PREMIUM_PRICES = {
  currency: 'USD',
  monthly: 2.99,
  yearly: 24.99,
};

/** Porcentaje que se ahorra pagando anual vs. 12 meses. */
export const yearlySavingPercent = ({ monthly, yearly } = PREMIUM_PRICES) =>
  Math.round((1 - yearly / (monthly * 12)) * 100);
