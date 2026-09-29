export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format(amount);
};

export const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString + 'T00:00:00');
  return date.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' });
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
