import {
  collection, doc, onSnapshot, addDoc, updateDoc, deleteDoc, writeBatch, increment,
} from 'firebase/firestore';
import { db } from '../firebaseConfig.js';

// Nombres de las colecciones de cada usuario: users/{uid}/{colección}
export const COLLECTIONS = {
  incomes: 'incomes',
  expenses: 'expenses',
  debts: 'debts',
  assets: 'assets',
  savingsGoals: 'savingsGoals',
  recurringExpenses: 'recurringExpenses',
};

const userCollection = (userId, name) => collection(db, 'users', userId, name);
const userDoc = (userId, name, id) => doc(db, 'users', userId, name, id);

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
