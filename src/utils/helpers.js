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

export const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString + 'T00:00:00');
  return date.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit', year: 'numeric' });
};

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
