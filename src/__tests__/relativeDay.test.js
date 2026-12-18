import { describe, expect, it } from 'vitest';
import { relativeDay } from '../utils/helpers.js';

describe('relativeDay', () => {
  const from = new Date(2026, 0, 1, 10); // 1 de enero
  it('hoy', () => expect(relativeDay('2026-01-01', from)).toBe('today'));
  it('ayer cruza el año', () => expect(relativeDay('2025-12-31', from)).toBe('yesterday'));
  it('otra fecha', () => expect(relativeDay('2025-12-30', from)).toBeNull());
  it('vacío', () => expect(relativeDay('', from)).toBeNull());
});
