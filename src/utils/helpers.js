// Crear un Intl.NumberFormat es costoso, así que guardamos uno por moneda
// en vez de crear uno nuevo cada vez que se formatea un monto.
const currencyFormatters = new Map();

export const formatCurrency = (amount, currency = 'ARS', locale = 'es-AR') => {
  const key = `${locale}|${currency}`;
  if (!currencyFormatters.has(key)) {
    currencyFormatters.set(key, new Intl.NumberFormat(locale, { style: 'currency', currency }));
  }
  return currencyFormatters.get(key).format(amount ?? 0);
};

const dateFormatters = new Map();

/** Formatea una fecha "YYYY-MM-DD" según el idioma/país del usuario (ej. "es-AR" → 17/12/2026). */
export const formatDate = (dateString, locale = 'es-AR') => {
  if (!dateString) return '—';
  if (!dateFormatters.has(locale)) {
    dateFormatters.set(locale, new Intl.DateTimeFormat(locale, { day: '2-digit', month: '2-digit', year: 'numeric' }));
  }
  return dateFormatters.get(locale).format(new Date(dateString + 'T00:00:00'));
};

/** Número abreviado para ejes de gráficos (ej. 1,2 M). */
export const formatCompact = (value, locale = 'es-AR') =>
  new Intl.NumberFormat(locale, { notation: 'compact' }).format(value);

/** Redondea a 2 decimales evitando errores de coma flotante (0.1 + 0.2). */
export const round2 = (value) => Math.round((value + Number.EPSILON) * 100) / 100;

/**
 * Devuelve la fecha de hoy a las 00:00 en hora local.
 * Es una función (y no una constante) para que siempre refleje el día actual,
 * aunque la app quede abierta de un día para el otro.
 */
export const getToday = () => {
  const date = new Date();
  date.setHours(0, 0, 0, 0);
  return date;
};

/**
 * Devuelve la fecha de hoy en formato YYYY-MM-DD usando la hora LOCAL.
 * No usar toISOString(): devuelve la fecha en UTC y en Argentina (UTC-3)
 * después de las 21 hs da la fecha de mañana.
 */
export const getTodayISO = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Convierte el valor de un input de monto a número.
 * Devuelve null si no es un número válido mayor a cero.
 */
export const parseAmount = (value) => {
  const number = parseFloat(value);
  return Number.isFinite(number) && number > 0 ? number : null;
};

/** Suma el campo `amount` de una lista. */
export const sumAmounts = (items) => items.reduce((sum, item) => sum + (item.amount || 0), 0);

/**
 * Filtra por texto en la descripción y por rango de fechas.
 * Las fechas se guardan como "YYYY-MM-DD", que se pueden comparar como texto
 * sin crear objetos Date.
 * @param {string|null} dateField - campo de fecha a filtrar ('date', 'dueDate') o null para ignorar fechas.
 */
export const filterItems = (items, { searchTerm = '', startDate = '', endDate = '' }, dateField = 'date') => {
  const term = searchTerm.trim().toLowerCase();
  return items.filter(item => {
    if (term && !(item.description || '').toLowerCase().includes(term)) return false;
    if (!dateField) return true;
    const value = item[dateField] || '';
    if (startDate && value < startDate) return false;
    if (endDate && value > endDate) return false;
    return true;
  });
};

/**
 * Campos de monto a guardar en Firestore.
 * Si el movimiento se cargó en otra moneda, `amount` queda SIEMPRE convertido a la moneda principal
 * del usuario (así totales y gráficos funcionan igual) y se guarda el original para mostrarlo.
 * @returns {object|null} null si la cotización no es válida.
 */
export const buildAmountFields = ({ amount, currency, rate, rateVariant }, baseCurrency) => {
  if (!currency || currency === baseCurrency) {
    return { amount, originalAmount: null, originalCurrency: null, exchangeRate: null, rateVariant: null };
  }
  const exchangeRate = parseAmount(rate);
  if (!exchangeRate) return null;
  return {
    amount: round2(amount * exchangeRate),
    originalAmount: amount,
    originalCurrency: currency,
    exchangeRate,
    rateVariant: rateVariant || null,
  };
};

/** Fecha de hoy menos N meses, como prefijo "YYYY-MM" (para filtrar historial). */
export const monthKeyMonthsAgo = (monthsAgo, from = new Date()) => {
  const date = new Date(from.getFullYear(), from.getMonth() - monthsAgo, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
};

/** Prefijo "YYYY-MM" del mes actual. */
export const currentMonthKey = (from = new Date()) => monthKeyMonthsAgo(0, from);

/**
 * 'today' o 'yesterday' si la fecha "YYYY-MM-DD" es hoy o ayer (hora local); si no, null.
 */
export const relativeDay = (dateString, from = new Date()) => {
  if (!dateString) return null;
  const toISO = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  if (dateString === toISO(from)) return 'today';
  const yesterday = new Date(from.getFullYear(), from.getMonth(), from.getDate() - 1);
  if (dateString === toISO(yesterday)) return 'yesterday';
  return null;
};
