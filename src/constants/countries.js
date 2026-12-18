// País → moneda por defecto. Los nombres de países y monedas los traduce el navegador
// con Intl.DisplayNames, así que no hace falta mantener traducciones a mano.
export const COUNTRIES = [
  { code: 'AR', currency: 'ARS' }, { code: 'BO', currency: 'BOB' }, { code: 'BR', currency: 'BRL' },
  { code: 'CL', currency: 'CLP' }, { code: 'CO', currency: 'COP' }, { code: 'CR', currency: 'CRC' },
  { code: 'CU', currency: 'CUP' }, { code: 'DO', currency: 'DOP' }, { code: 'EC', currency: 'USD' },
  { code: 'SV', currency: 'USD' }, { code: 'GT', currency: 'GTQ' }, { code: 'HN', currency: 'HNL' },
  { code: 'MX', currency: 'MXN' }, { code: 'NI', currency: 'NIO' }, { code: 'PA', currency: 'USD' },
  { code: 'PY', currency: 'PYG' }, { code: 'PE', currency: 'PEN' }, { code: 'PR', currency: 'USD' },
  { code: 'UY', currency: 'UYU' }, { code: 'VE', currency: 'USD' },
  { code: 'ES', currency: 'EUR' }, { code: 'US', currency: 'USD' }, { code: 'CA', currency: 'CAD' },
  { code: 'GB', currency: 'GBP' }, { code: 'IE', currency: 'EUR' }, { code: 'AU', currency: 'AUD' },
  { code: 'NZ', currency: 'NZD' }, { code: 'DE', currency: 'EUR' }, { code: 'FR', currency: 'EUR' },
  { code: 'IT', currency: 'EUR' }, { code: 'PT', currency: 'EUR' }, { code: 'NL', currency: 'EUR' },
  { code: 'CH', currency: 'CHF' }, { code: 'JP', currency: 'JPY' }, { code: 'IN', currency: 'INR' },
  { code: 'ZA', currency: 'ZAR' },
];

// Monedas que se pueden elegir como principal o para cargar un movimiento en otra moneda.
export const CURRENCIES = [...new Set(['USD', 'EUR', ...COUNTRIES.map(c => c.currency)])];

export const SUPPORTED_LANGUAGES = ['es', 'en'];
export const DEFAULT_PROFILE = { country: 'AR', currency: 'ARS', language: 'es' };

export const getCountry = (code) => COUNTRIES.find(c => c.code === code);

/** Idioma soportado a partir de un tag del navegador ("es-AR" → "es"). */
export const pickLanguage = (tag = '') => {
  const lang = tag.slice(0, 2).toLowerCase();
  return SUPPORTED_LANGUAGES.includes(lang) ? lang : 'en';
};

/** Adivina el país a partir del idioma del navegador ("es-UY" → "UY"), si lo tenemos en la lista. */
export const guessCountry = (tag = '') => {
  const region = tag.split('-')[1]?.toUpperCase();
  return getCountry(region) ? region : null;
};

/** Locale para formatear números y fechas: idioma del usuario + su país ("es-UY", "en-US"). */
export const buildLocale = (language, country) => `${language}-${country}`;

/** Nombre del país en el idioma indicado. */
export const countryName = (code, language) => {
  try { return new Intl.DisplayNames([language], { type: 'region' }).of(code); } catch { return code; }
};

/** Nombre de la moneda en el idioma indicado. */
export const currencyName = (code, language) => {
  try { return new Intl.DisplayNames([language], { type: 'currency' }).of(code); } catch { return code; }
};
