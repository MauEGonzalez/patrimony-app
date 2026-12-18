import { EmailAuthProvider, deleteUser, reauthenticateWithCredential, signOut } from 'firebase/auth';
import { clearIndexedDbPersistence, terminate, waitForPendingWrites } from 'firebase/firestore';
import { auth, db } from '../firebaseConfig.js';
import { isNativeApp } from '../platform/native.js';
import { deleteAllUserData } from './firestoreService.js';

const PENDING_WRITES_TIMEOUT_MS = 5000;

/**
 * Borra todo lo que la app guarda en este dispositivo: en el teléfono los avisos programados,
 * los ajustes y la sesión de compras; en todos lados la copia local de Firestore.
 */
export const clearLocalData = async () => {
  // En el teléfono: que el próximo usuario no herede avisos de deudas ni el bloqueo con huella.
  if (isNativeApp()) {
    try {
      const [{ cancelDebtReminders }, { clearDevicePrefs }, { logOutPurchases }] = await Promise.all([
        import('./debtReminders.js'),
        import('../platform/devicePreferences.js'),
        import('./purchases.js'),
      ]);
      await Promise.all([cancelDebtReminders(), clearDevicePrefs(), logOutPurchases()]);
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
};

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

  await clearLocalData();

  window.location.assign('/login');
};

/**
 * Elimina la cuenta para siempre (lo exige Google Play):
 * 1. Pide la contraseña otra vez (Firebase lo exige para operaciones sensibles).
 * 2. Borra todos los datos del usuario en Firestore.
 * 3. Borra el usuario de Firebase Authentication.
 * 4. Limpia lo guardado en el dispositivo y vuelve al login.
 * Si falla la contraseña o la conexión, no se borra nada.
 * @throws error de Firebase (ej. auth/invalid-credential, auth/too-many-requests, unavailable)
 */
export const deleteAccount = async (password) => {
  const user = auth.currentUser;
  if (!user?.email) throw new Error('No hay una sesión iniciada');
  await reauthenticateWithCredential(user, EmailAuthProvider.credential(user.email, password));
  await deleteAllUserData(user.uid);
  await deleteUser(user);
  await clearLocalData();
  window.location.assign('/login?deleted=1');
};
