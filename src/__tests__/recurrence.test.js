import { describe, expect, it } from 'vitest';
import { addDays, addMonth, computeDueOccurrences, MAX_OCCURRENCES, nextOccurrence } from '../utils/recurrence.js';

describe('addDays', () => {
  it('cruza meses y años', () => {
    expect(addDays('2026-01-31', 1)).toBe('2026-02-01');
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
  });
  it('maneja años bisiestos', () => {
    expect(addDays('2028-02-28', 1)).toBe('2028-02-29');
  });
});

describe('addMonth', () => {
  it('usa el último día cuando el mes es más corto, sin "correrse" después', () => {
    expect(addMonth('2026-01-31', 31)).toBe('2026-02-28');
    expect(addMonth('2026-02-28', 31)).toBe('2026-03-31');
    expect(addMonth('2026-03-31', 31)).toBe('2026-04-30');
  });
  it('pasa de diciembre a enero', () => {
    expect(addMonth('2026-12-15', 15)).toBe('2027-01-15');
  });
});

describe('nextOccurrence', () => {
  it.each([
    ['daily', '2026-05-02'],
    ['weekly', '2026-05-08'],
    ['biweekly', '2026-05-15'],
    ['monthly', '2026-06-01'],
  ])('%s', (frequency, expected) => {
    expect(nextOccurrence('2026-05-01', frequency, 1)).toBe(expected);
  });
});

describe('computeDueOccurrences', () => {
  it('no registra nada si la fecha es futura', () => {
    expect(computeDueOccurrences({ nextDate: '2026-12-20', frequency: 'monthly', anchorDay: 20 }, '2026-12-17'))
      .toEqual({ dates: [], nextDate: '2026-12-20' });
  });

  it('registra la fecha de hoy', () => {
    expect(computeDueOccurrences({ nextDate: '2026-12-17', frequency: 'monthly', anchorDay: 17 }, '2026-12-17'))
      .toEqual({ dates: ['2026-12-17'], nextDate: '2027-01-17' });
  });

  it('recupera los meses que no abrió la app', () => {
    const result = computeDueOccurrences({ nextDate: '2026-09-05', frequency: 'monthly', anchorDay: 5 }, '2026-12-17');
    expect(result.dates).toEqual(['2026-09-05', '2026-10-05', '2026-11-05', '2026-12-05']);
    expect(result.nextDate).toBe('2027-01-05');
  });

  it('tiene un tope y deja la próxima fecha en el futuro', () => {
    const result = computeDueOccurrences({ nextDate: '2020-01-01', frequency: 'daily' }, '2026-12-17');
    expect(result.dates).toHaveLength(MAX_OCCURRENCES);
    expect(result.nextDate > '2026-12-17').toBe(true);
  });
});
