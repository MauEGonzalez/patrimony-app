import { signOut } from 'firebase/auth';
import { clearIndexedDbPersistence, terminate, waitForPendingWrites } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig.js';
import { isNativeApp } from '../platform/native.js';

const PENDING_WRITES_TIMEOUT_MS = 5000;

/**
 * Cierra sesión de forma segura:
 * 1. Espera (hasta 5 s) a que se suban los cambios pendientes, para no perder nada.
 * 2. Cierra la sesión de Firebase.
 * 3. Borra la copia local de los datos (importante en computadoras compartidas)
 *    y, en el teléfono, los avisos programados y los ajustes del dispositivo.
 * 4. Recarga la app en /login con Firestore limpio.
 */
export const logout = async () => {
  await Promise.race([
    waitForPendingWrites(db),
    new Promise(resolve => setTimeout(resolve, PENDING_WRITES_TIMEOUT_MS)),
  ]).catch(() => {});

  await signOut(auth);

  // En el teléfono: que el próximo usuario no herede avisos de deudas ni el bloqueo con huella.
  if (isNativeApp()) {
    try {
      const [{ cancelDebtReminders }, { clearDevicePrefs }] = await Promise.all([
        import('./debtReminders.js'),
        import('../platform/devicePreferences.js'),
      ]);
      await Promise.all([cancelDebtReminders(), clearDevicePrefs()]);
    } catch (error) {
      console.warn('No se pudieron limpiar los ajustes del dispositivo:', error);
    }
  }

  try {
    await terminate(db);
    await clearIndexedDbPersistence(db);
  } catch (error) {
    // Si otra pestaña sigue usando la base local no se puede borrar; no bloquea el cierre de sesión.
    console.warn('No se pudo borrar la caché local:', error);
  }

  window.location.assign('/login');
};
