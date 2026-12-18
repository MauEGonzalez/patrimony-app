import { describe, expect, it } from 'vitest';
import { getMonthMood } from '../utils/monthMood.js';

describe('getMonthMood', () => {
  it('sin movimientos', () => expect(getMonthMood({ totalIncome: 0, totalExpenses: 0 })).toBe('empty'));
  it('gasta poco', () => expect(getMonthMood({ totalIncome: 1000, totalExpenses: 300 })).toBe('great'));
  it('gasta 80% o más', () => expect(getMonthMood({ totalIncome: 1000, totalExpenses: 800 })).toBe('tight'));
  it('gasta más de lo que entra', () => expect(getMonthMood({ totalIncome: 1000, totalExpenses: 1200 })).toBe('over'));
  it('solo gastos', () => expect(getMonthMood({ totalIncome: 0, totalExpenses: 50 })).toBe('over'));
});
