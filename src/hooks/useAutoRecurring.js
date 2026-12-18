import { useEffect, useRef, useState } from 'react';
import { useAuth } from './useAuth.js';
import { usePremium } from './usePremium.js';
import { useFinanceData } from './useFinanceData.js';
import { logDueRecurringExpenses } from '../services/firestoreService.js';
import { getTodayISO } from '../utils/helpers.js';

const RETRY_DELAY_MS = 3000;
const MAX_RETRIES = 5;

/**
 * (Premium) Registra solos los gastos recurrentes automáticos cuya fecha ya llegó.
 * Corre al abrir la app y cada vez que cambian las plantillas.
 * @param {(count: number) => void} onLogged se llama con la cantidad de gastos creados.
 */
export const useAutoRecurring = (onLogged) => {
  const { currentUser } = useAuth();
  const { isPremium } = usePremium();
  const { recurringExpenses, loaded } = useFinanceData();
  const inFlight = useRef(new Set());
  const retries = useRef(new Map());
  const [retryTick, setRetryTick] = useState(0);
  const onLoggedRef = useRef(onLogged);

  useEffect(() => { onLoggedRef.current = onLogged; }, [onLogged]);

  useEffect(() => {
    const userId = currentUser?.uid;
    if (!userId || !isPremium || !loaded.recurringExpenses) return;

    const today = getTodayISO();
    const due = recurringExpenses.filter(r => r.autoLog && r.nextDate && r.nextDate <= today);

    due.forEach(async (template) => {
      // Evita lanzar dos veces la misma plantilla mientras la primera escritura está en curso.
      const key = `${template.id}:${template.nextDate}`;
      if (inFlight.current.has(key)) return;
      inFlight.current.add(key);
      const retryLater = () => {
        inFlight.current.delete(key);
        const attempts = (retries.current.get(key) ?? 0) + 1;
        retries.current.set(key, attempts);
        if (attempts <= MAX_RETRIES) setTimeout(() => setRetryTick(n => n + 1), RETRY_DELAY_MS * attempts);
      };
      try {
        const count = await logDueRecurringExpenses(userId, template.id, today);
        if (count === null) retryLater(); // plantilla recién creada, todavía no está en el servidor
        else if (count > 0) onLoggedRef.current?.(count);
      } catch (error) {
        console.error('No se pudieron registrar los gastos recurrentes:', error);
        retryLater();
      }
    });
  }, [currentUser?.uid, isPremium, loaded.recurringExpenses, recurringExpenses, retryTick]);
};
