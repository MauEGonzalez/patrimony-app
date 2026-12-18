import { monthKeyMonthsAgo } from './helpers.js';

/** Lista de meses "YYYY-MM" desde `startKey` hasta `endKey` inclusive. */
export const monthRange = (startKey, endKey) => {
  const result = [];
  let [y, m] = startKey.split('-').map(Number);
  const [endY, endM] = endKey.split('-').map(Number);
  while (y < endY || (y === endY && m <= endM)) {
    result.push(`${y}-${String(m).padStart(2, '0')}`);
    m += 1;
    if (m > 12) { m = 1; y += 1; }
  }
  return result;
};

/**
 * Ingresos y gastos por mes para el gráfico de evolución.
 * Incluye los meses sin movimientos (en 0) para que el eje de tiempo sea continuo.
 * @param {number|null} monthsBack cantidad de meses a mostrar (incluye el actual); null = todo el historial
 * @returns {{ key: string, income: number, expenses: number }[]}
 */
export const buildMonthlySeries = (incomes, expenses, monthsBack, now = new Date()) => {
  const totals = {};
  const add = (items, field) => items.forEach(({ date, amount }) => {
    if (!date) return;
    const key = date.slice(0, 7);
    totals[key] ??= { income: 0, expenses: 0 };
    totals[key][field] += amount || 0;
  });
  add(incomes, 'income');
  add(expenses, 'expenses');

  const endKey = monthKeyMonthsAgo(0, now);
  const dataKeys = Object.keys(totals).filter(k => k <= endKey).sort();
  let startKey;
  if (monthsBack) startKey = monthKeyMonthsAgo(monthsBack - 1, now);
  else startKey = dataKeys[0] ?? endKey;

  return monthRange(startKey, endKey).map(key => ({
    key,
    income: totals[key]?.income ?? 0,
    expenses: totals[key]?.expenses ?? 0,
  }));
};
