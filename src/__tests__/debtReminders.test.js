import { describe, expect, it, vi } from 'vitest';

vi.mock('@capacitor/local-notifications', () => ({ LocalNotifications: {} }));
const { buildDebtReminders, REMINDER_HOUR } = await import('../services/debtReminders.js');

const t = (key, values) => (values ? `${key}|${values.description}|${values.amount}` : key);
const money = (n) => `$${n}`;
const now = new Date(2026, 11, 18, 12, 0); // 18/12/2026 12:00

describe('avisos de vencimiento', () => {
  it('programa el día anterior y el día del vencimiento a las 9:00', () => {
    const [before, due] = buildDebtReminders([{ id: 'abc', description: 'Tarjeta', amount: 3000, dueDate: '2026-12-25' }], t, money, now);
    expect(before.schedule.at).toEqual(new Date(2026, 11, 24, REMINDER_HOUR));
    expect(due.schedule.at).toEqual(new Date(2026, 11, 25, REMINDER_HOUR));
    expect(before.title).toBe('reminders.tomorrowTitle');
    expect(due.body).toBe('reminders.todayBody|Tarjeta|$3000');
    expect(before.extra).toEqual({ kind: 'debt-reminder', debtId: 'abc' });
  });

  it('no programa avisos en el pasado ni de deudas vencidas', () => {
    const result = buildDebtReminders([
      { id: 'hoy', description: 'Vence hoy', amount: 1, dueDate: '2026-12-18' },   // 9:00 de hoy ya pasó
      { id: 'manana', description: 'Mañana', amount: 1, dueDate: '2026-12-19' },  // el "día anterior" es hoy a las 9: ya pasó
      { id: 'vieja', description: 'Vencida', amount: 1, dueDate: '2026-12-01' },
      { id: 'sin', description: 'Sin fecha', amount: 1 },
    ], t, money, now);
    expect(result.map(n => n.extra.debtId)).toEqual(['manana']);
    expect(result[0].title).toBe('reminders.todayTitle');
  });

  it('usa ids enteros únicos y válidos para Android', () => {
    const debts = Array.from({ length: 50 }, (_, i) => ({ id: `deuda-${i}`, description: 'x', amount: 1, dueDate: '2027-02-10' }));
    const ids = buildDebtReminders(debts, t, money, now).map(n => n.id);
    expect(new Set(ids).size).toBe(100);
    ids.forEach(id => {
      expect(Number.isInteger(id)).toBe(true);
      expect(id).toBeGreaterThanOrEqual(0);
      expect(id).toBeLessThan(2 ** 31);
    });
  });
});
