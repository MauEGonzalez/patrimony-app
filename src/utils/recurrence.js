// Cálculo de fechas de gastos recurrentes. Todo trabaja con texto "YYYY-MM-DD"
// en hora local, igual que el resto de la app.

const pad = (n) => String(n).padStart(2, '0');
const toISO = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;
const parse = (iso) => iso.split('-').map(Number);
const daysInMonth = (year, month) => new Date(year, month, 0).getDate(); // month: 1-12

/** Suma días a una fecha ISO. */
export const addDays = (iso, days) => {
  const [y, m, d] = parse(iso);
  const date = new Date(y, m - 1, d + days);
  return toISO(date.getFullYear(), date.getMonth() + 1, date.getDate());
};

/**
 * Mismo día del mes siguiente. Si ese día no existe (ej. 31 en febrero), usa el último día del mes.
 * `anchorDay` es el día original elegido por el usuario: así 31/01 → 28/02 → 31/03 (no se "corre").
 */
export const addMonth = (iso, anchorDay) => {
  const [y, m, d] = parse(iso);
  const year = m === 12 ? y + 1 : y;
  const month = m === 12 ? 1 : m + 1;
  const day = Math.min(anchorDay ?? d, daysInMonth(year, month));
  return toISO(year, month, day);
};

export const nextOccurrence = (iso, frequency, anchorDay) => {
  switch (frequency) {
    case 'daily': return addDays(iso, 1);
    case 'weekly': return addDays(iso, 7);
    case 'biweekly': return addDays(iso, 14);
    case 'monthly':
    default: return addMonth(iso, anchorDay);
  }
};

// Tope de seguridad: si alguien no abre la app en mucho tiempo, no generamos cientos de gastos de golpe.
export const MAX_OCCURRENCES = 62;

/**
 * Fechas que ya vencieron (hasta hoy incluido) y la próxima fecha pendiente.
 * @param {{nextDate: string, frequency: string, anchorDay?: number}} template
 */
export const computeDueOccurrences = ({ nextDate, frequency, anchorDay }, todayISO) => {
  const dates = [];
  let current = nextDate;
  while (current <= todayISO && dates.length < MAX_OCCURRENCES) {
    dates.push(current);
    current = nextOccurrence(current, frequency, anchorDay);
  }
  // Si cortamos por el tope, salteamos lo que queda hasta hoy para no seguir acumulando.
  while (current <= todayISO) current = nextOccurrence(current, frequency, anchorDay);
  return { dates, nextDate: current };
};
