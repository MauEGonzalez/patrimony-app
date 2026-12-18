import { describe, expect, it } from 'vitest';
import {
  buildAmountFields, currentMonthKey, filterItems, formatCurrency, formatDate, monthKeyMonthsAgo,
  parseAmount, round2, sumAmounts,
} from '../utils/helpers.js';

describe('parseAmount', () => {
  it('acepta números positivos', () => {
    expect(parseAmount('1500.5')).toBe(1500.5);
    expect(parseAmount(20)).toBe(20);
  });
  it.each(['', '0', '-5', 'abc', null, undefined, 'Infinity'])('rechaza %s', (value) => {
    expect(parseAmount(value)).toBeNull();
  });
});

describe('round2', () => {
  it('evita errores de coma flotante', () => {
    expect(round2(0.1 + 0.2)).toBe(0.3);
    expect(round2(1.005)).toBe(1.01);
  });
});

describe('buildAmountFields', () => {
  it('en la moneda principal guarda el monto tal cual y limpia los campos de conversión', () => {
    expect(buildAmountFields({ amount: 100, currency: 'ARS', rate: '1200' }, 'ARS')).toEqual({
      amount: 100, originalAmount: null, originalCurrency: null, exchangeRate: null, rateVariant: null,
    });
  });
  it('en otra moneda convierte y guarda el original', () => {
    expect(buildAmountFields({ amount: 50, currency: 'USD', rate: '1234.5', rateVariant: 'blue' }, 'ARS')).toEqual({
      amount: 61725, originalAmount: 50, originalCurrency: 'USD', exchangeRate: 1234.5, rateVariant: 'blue',
    });
  });
  it('devuelve null si falta la cotización', () => {
    expect(buildAmountFields({ amount: 50, currency: 'USD', rate: '' }, 'ARS')).toBeNull();
  });
});

describe('filterItems', () => {
  const items = [
    { description: 'Sueldo', date: '2026-11-30' },
    { description: 'Alquiler', date: '2026-12-01' },
    { description: 'Freelance sueldo extra', date: '2026-12-15' },
    { date: '2026-12-10' }, // sin descripción no debe romper
  ];
  it('filtra por texto sin importar mayúsculas', () => {
    expect(filterItems(items, { searchTerm: 'SUELDO' }).map(i => i.date)).toEqual(['2026-11-30', '2026-12-15']);
  });
  it('filtra por rango de fechas inclusivo', () => {
    expect(filterItems(items, { startDate: '2026-12-01', endDate: '2026-12-10' }).map(i => i.date))
      .toEqual(['2026-12-01', '2026-12-10']);
  });
  it('ignora las fechas si dateField es null', () => {
    expect(filterItems(items, { startDate: '2030-01-01' }, null)).toHaveLength(4);
  });
});

describe('formato', () => {
  it('formatea moneda según locale', () => {
    expect(formatCurrency(1234.5, 'USD', 'en-US')).toBe('$1,234.50');
    expect(formatCurrency(1234.5, 'ARS', 'es-AR')).toMatch(/1\.234,50/);
  });
  it('formatea fechas sin corrimiento de zona horaria', () => {
    expect(formatDate('2026-12-01', 'es-AR')).toBe('01/12/2026');
    expect(formatDate('2026-12-01', 'en-US')).toBe('12/01/2026');
    expect(formatDate('')).toBe('—');
  });
  it('suma montos ignorando faltantes', () => {
    expect(sumAmounts([{ amount: 10 }, {}, { amount: 5.5 }])).toBe(15.5);
  });
});

describe('meses', () => {
  const now = new Date(2026, 0, 15); // 15 de enero de 2026
  it('mes actual y meses anteriores, cruzando el año', () => {
    expect(currentMonthKey(now)).toBe('2026-01');
    expect(monthKeyMonthsAgo(1, now)).toBe('2025-12');
    expect(monthKeyMonthsAgo(13, now)).toBe('2024-12');
  });
});
