import { describe, expect, it } from 'vitest';
import { computeBudgetStatus } from '../utils/budgets.js';
import { buildMonthlySeries, monthRange } from '../utils/charts.js';
import { normalizeKey } from '../constants/categories.js';
import { yearlySavingPercent } from '../constants/pricing.js';

describe('computeBudgetStatus', () => {
  const expenses = [
    { category: 'food', amount: 800, date: '2026-12-02' },
    { category: 'food', amount: 300, date: '2026-12-10' },
    { category: 'food', amount: 999, date: '2026-11-30' }, // otro mes: no cuenta
    { category: 'leisure', amount: 85, date: '2026-12-05' },
  ];
  const budgets = [
    { id: 'food', category: 'food', amount: 1000 },
    { id: 'leisure', category: 'leisure', amount: 100 },
    { id: 'housing', category: 'housing', amount: 500 },
  ];
  const result = computeBudgetStatus(budgets, expenses, '2026-12');

  it('calcula gasto, porcentaje y estado, ordenado por porcentaje', () => {
    expect(result.map(r => [r.category, r.spent, r.percent, r.status])).toEqual([
      ['food', 1100, 110, 'over'],
      ['leisure', 85, 85, 'warning'],
      ['housing', 0, 0, 'ok'],
    ]);
    expect(result[0].remaining).toBe(-100);
  });
});

describe('gráfico de evolución', () => {
  it('monthRange incluye ambos extremos y cruza el año', () => {
    expect(monthRange('2026-11', '2027-02')).toEqual(['2026-11', '2026-12', '2027-01', '2027-02']);
  });

  it('completa con ceros los meses sin datos y respeta el rango', () => {
    const now = new Date(2026, 11, 17);
    const series = buildMonthlySeries(
      [{ date: '2026-12-01', amount: 100 }, { date: '2025-01-01', amount: 7 }],
      [{ date: '2026-10-15', amount: 40 }],
      6,
      now,
    );
    expect(series.map(s => s.key)).toEqual(['2026-07', '2026-08', '2026-09', '2026-10', '2026-11', '2026-12']);
    expect(series.at(-1)).toEqual({ key: '2026-12', income: 100, expenses: 0 });
    expect(series[3]).toEqual({ key: '2026-10', income: 0, expenses: 40 });
  });

  it('"todo el historial" arranca en el primer mes con datos', () => {
    const series = buildMonthlySeries([{ date: '2026-09-01', amount: 1 }], [], null, new Date(2026, 11, 17));
    expect(series.map(s => s.key)).toEqual(['2026-09', '2026-10', '2026-11', '2026-12']);
  });

  it('sin datos devuelve solo el mes actual', () => {
    expect(buildMonthlySeries([], [], null, new Date(2026, 11, 17))).toHaveLength(1);
  });
});

describe('datos de la versión anterior', () => {
  it('convierte categorías en español a claves', () => {
    expect(normalizeKey('Comida')).toBe('food');
    expect(normalizeKey('Pago de Deudas')).toBe('debtPayment');
    expect(normalizeKey('Mensual')).toBe('monthly');
    expect(normalizeKey('food')).toBe('food');
  });
});

describe('precios', () => {
  it('el plan anual ahorra 30%', () => {
    expect(yearlySavingPercent({ monthly: 2.99, yearly: 24.99 })).toBe(30);
  });
});
