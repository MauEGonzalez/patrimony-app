import { LocalNotifications } from '@capacitor/local-notifications';
import { addDays } from '../utils/recurrence.js';

// (Premium, app móvil) Avisos locales de vencimiento de deudas.
// Son notificaciones programadas en el propio teléfono: no necesitan servidor ni internet.

const KIND = 'debt-reminder';
export const REMINDER_HOUR = 9; // 9:00 hora local

/** Id numérico estable (las notificaciones de Android usan enteros de 32 bits). */
const hashId = (text) => {
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) hash = (hash * 31 + text.charCodeAt(i)) | 0;
  return Math.abs(hash) % 1_000_000_000;
};

const at = (iso, hour) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d, hour, 0, 0);
};

/**
 * Arma la lista de avisos: el día anterior y el día del vencimiento, a las 9:00.
 * Función pura (se testea sin teléfono).
 * @param {{id: string, description: string, amount: number, dueDate: string}[]} debts
 * @param {(key: string, values: object) => string} t
 * @param {(n: number) => string} formatMoney
 */
export const buildDebtReminders = (debts, t, formatMoney, now = new Date()) => {
  const notifications = [];
  const pad = (n) => String(n).padStart(2, '0');
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  debts.forEach((debt) => {
    if (!debt.dueDate || debt.dueDate < today) return;
    const values = { description: debt.description, amount: formatMoney(debt.amount) };
    const base = hashId(debt.id) * 2;
    const candidates = [
      { id: base, date: at(addDays(debt.dueDate, -1), REMINDER_HOUR), title: t('reminders.tomorrowTitle'), body: t('reminders.tomorrowBody', values) },
      { id: base + 1, date: at(debt.dueDate, REMINDER_HOUR), title: t('reminders.todayTitle'), body: t('reminders.todayBody', values) },
    ];
    candidates
      .filter(c => c.date > now)
      .forEach(c => notifications.push({
        id: c.id % 2_147_483_647,
        title: c.title,
        body: c.body,
        schedule: { at: c.date, allowWhileIdle: true },
        extra: { kind: KIND, debtId: debt.id },
      }));
  });
  return notifications;
};

/** Cancela todos los avisos de deudas programados por la app. */
export const cancelDebtReminders = async () => {
  const { notifications } = await LocalNotifications.getPending();
  const ours = notifications.filter(n => n.extra?.kind === KIND);
  if (ours.length) await LocalNotifications.cancel({ notifications: ours.map(n => ({ id: n.id })) });
};

/** Reemplaza los avisos programados por los de la lista actual de deudas. */
export const syncDebtReminders = async (debts, t, formatMoney) => {
  await cancelDebtReminders();
  const notifications = buildDebtReminders(debts, t, formatMoney);
  if (notifications.length) await LocalNotifications.schedule({ notifications });
  return notifications.length;
};

// Id fijo para el aviso de prueba: queda fuera del rango que usan los avisos de deudas (< 2.000.000.000).
const TEST_NOTIFICATION_ID = 2_100_000_000;
export const TEST_NOTIFICATION_DELAY_MS = 10_000;

/** (Solo builds de prueba) Muestra un aviso de ejemplo a los 10 segundos, para verificar que llegan. */
export const sendTestNotification = (title, body) => LocalNotifications.schedule({
  notifications: [{
    id: TEST_NOTIFICATION_ID,
    title,
    body,
    schedule: { at: new Date(Date.now() + TEST_NOTIFICATION_DELAY_MS), allowWhileIdle: true },
    extra: { kind: 'test' },
  }],
});

/** Pide permiso para notificaciones (Android 13+ / iOS). @returns {Promise<boolean>} */
export const requestNotificationPermission = async () => {
  const current = await LocalNotifications.checkPermissions();
  if (current.display === 'granted') return true;
  const result = await LocalNotifications.requestPermissions();
  return result.display === 'granted';
};
