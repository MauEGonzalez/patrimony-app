// Cotizaciones para cargar movimientos en otra moneda (función Premium).
// - Dólar en Argentina: DolarApi (oficial, MEP, blue), porque el tipo de cambio "de mercado" no sirve allá.
// - Resto de los pares: ExchangeRate-API (open.er-api.com), gratis y sin clave.
// El usuario siempre puede corregir la cotización a mano.

const cache = new Map();
const CACHE_MS = 10 * 60 * 1000;

const cached = async (key, fetcher) => {
  const hit = cache.get(key);
  if (hit && Date.now() - hit.time < CACHE_MS) return hit.value;
  const value = await fetcher();
  cache.set(key, { value, time: Date.now() });
  return value;
};

const getJSON = async (url) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`HTTP ${response.status} en ${url}`);
  return response.json();
};

/** Variantes de cotización disponibles para un par de monedas. */
export const getRateVariants = (from, to) =>
  (from === 'USD' && to === 'ARS') ? ['oficial', 'bolsa', 'blue'] : ['market'];

/**
 * Devuelve cuántas unidades de `to` vale 1 unidad de `from`.
 * @param {'oficial'|'bolsa'|'blue'|'market'} variant
 */
export const fetchExchangeRate = async (from, to, variant = 'market') => {
  if (from === to) return 1;

  if (from === 'USD' && to === 'ARS' && variant !== 'market') {
    const data = await cached(`dolarapi:${variant}`, () => getJSON(`https://dolarapi.com/v1/dolares/${variant}`));
    // Usamos el precio de venta: es lo que cuesta comprar dólares.
    const rate = Number(data?.venta);
    if (!rate) throw new Error('Respuesta de DolarApi sin cotización');
    return rate;
  }

  const data = await cached(`erapi:${from}`, () => getJSON(`https://open.er-api.com/v6/latest/${from}`));
  const rate = Number(data?.rates?.[to]);
  if (data?.result !== 'success' || !rate) throw new Error(`Sin cotización para ${from}→${to}`);
  return rate;
};
