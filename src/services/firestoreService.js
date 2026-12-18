import {
  collection, doc, onSnapshot, addDoc, updateDoc, deleteDoc, setDoc, writeBatch, increment,
  runTransaction, serverTimestamp, getDocsFromServer,
} from 'firebase/firestore';
import { db } from '../firebaseConfig.js';
import { computeDueOccurrences } from '../utils/recurrence.js';

// Nombres de las colecciones de cada usuario: users/{uid}/{colección}
export const COLLECTIONS = {
  incomes: 'incomes',
  expenses: 'expenses',
  debts: 'debts',
  assets: 'assets',
  savingsGoals: 'savingsGoals',
  recurringExpenses: 'recurringExpenses',
  budgets: 'budgets',
};

const userCollection = (userId, name) => collection(db, 'users', userId, name);
const userDoc = (userId, name, id) => doc(db, 'users', userId, name, id);
const profileDoc = (userId) => doc(db, 'users', userId);

// ---------- Perfil (users/{uid}): país, moneda, idioma ----------

/** Escucha el perfil. onData recibe null si todavía no existe (usuario sin configurar). */
export const subscribeToProfile = (userId, onData, onError) =>
  onSnapshot(profileDoc(userId), (snap) => onData(snap.exists() ? snap.data() : null), onError);

export const saveProfile = (userId, data) =>
  setDoc(profileDoc(userId), { ...data, updatedAt: serverTimestamp() }, { merge: true });

// ---------- Colecciones ----------

/**
 * Escucha en tiempo real una colección del usuario.
 * @returns {() => void} función para cancelar la suscripción.
 */
export const subscribeToCollection = (userId, name, onData, onError) =>
  onSnapshot(
    userCollection(userId, name),
    (snap) => onData(snap.docs.map(d => ({ id: d.id, ...d.data() }))),
    onError
  );

export const addItem = (userId, name, data) => addDoc(userCollection(userId, name), data);

export const updateItem = (userId, name, id, data) => updateDoc(userDoc(userId, name, id), data);

export const deleteItem = (userId, name, id) => deleteDoc(userDoc(userId, name, id));

/** Crea o reemplaza un documento con un id elegido (ej. un presupuesto por categoría). */
export const setItem = (userId, name, id, data) => setDoc(userDoc(userId, name, id), data);

/** Suma (o resta, con un número negativo) de forma atómica a un campo numérico. */
export const incrementField = (userId, name, id, field, amount) =>
  updateItem(userId, name, id, { [field]: increment(amount) });

/**
 * Registra el pago de una deuda: crea el gasto y borra la deuda en un único batch,
 * así o se hacen las dos cosas o no se hace ninguna.
 */
export const payDebt = (userId, debtId, expense) => {
  const batch = writeBatch(db);
  batch.set(doc(userCollection(userId, COLLECTIONS.expenses)), expense);
  batch.delete(userDoc(userId, COLLECTIONS.debts, debtId));
  return batch.commit();
};

/**
 * Registra los gastos pendientes de una plantilla recurrente automática y adelanta su próxima fecha.
 * Usa una transacción: si la app está abierta en dos dispositivos a la vez, el segundo ve la
 * fecha ya actualizada y no duplica los gastos.
 * @returns {Promise<number|null>} cantidad de gastos creados, o null si la plantilla todavía no llegó
 *   al servidor (recién creada): en ese caso hay que reintentar en unos segundos.
 */
export const logDueRecurringExpenses = (userId, templateId, todayISO) =>
  runTransaction(db, async (tx) => {
    const ref = userDoc(userId, COLLECTIONS.recurringExpenses, templateId);
    const snap = await tx.get(ref);
    if (!snap.exists()) return null;
    const template = snap.data();
    if (!template.autoLog || !template.nextDate) return 0;

    const { dates, nextDate } = computeDueOccurrences(template, todayISO);
    if (dates.length === 0) return 0;

    dates.forEach(date => {
      tx.set(doc(userCollection(userId, COLLECTIONS.expenses)), {
        description: template.description,
        amount: template.amount,
        category: template.category,
        date,
        recurringId: templateId,
      });
    });
    tx.update(ref, { nextDate });
    return dates.length;
  });

// ---------- Borrado de cuenta ----------

const BATCH_LIMIT = 400; // Firestore acepta hasta 500 operaciones por lote

/**
 * Borra TODOS los datos del usuario: cada colección y el perfil.
 * Lee del servidor (no de la copia local) para no dejar nada sin borrar;
 * por eso necesita conexión.
 * @returns {Promise<number>} cantidad de documentos borrados (sin contar el perfil).
 */
export const deleteAllUserData = async (userId) => {
  let deleted = 0;
  for (const name of Object.values(COLLECTIONS)) {
    const snap = await getDocsFromServer(userCollection(userId, name));
    for (let i = 0; i < snap.docs.length; i += BATCH_LIMIT) {
      const batch = writeBatch(db);
      snap.docs.slice(i, i + BATCH_LIMIT).forEach(d => batch.delete(d.ref));
      await batch.commit();
    }
    deleted += snap.size;
  }
  await deleteDoc(profileDoc(userId));
  return deleted;
};
