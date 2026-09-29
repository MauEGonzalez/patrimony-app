import React, { useState, useEffect } from 'react';
import { db } from '../../firebaseConfig.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { collection, onSnapshot, addDoc, deleteDoc, doc } from "firebase/firestore";
import { showSuccessAlert, showErrorAlert, showConfirmDialog, showOperationError } from '../../utils/alerts.js';
import { getTodayISO, parseAmount } from '../../utils/helpers.js';
import styles from './GastosRecurrentesPage.module.css';
import AddRecurringExpenseForm from '../../components/addRecurringExpenseForm/AddRecurringExpenseForm.jsx';
import RecurringExpenseCard from '../../components/recurringExpenseCard/RecurringExpenseCard.jsx';

export default function GastosRecurrentesPage() {
  const [recurringExpenses, setRecurringExpenses] = useState([]);
  const { currentUser } = useAuth();
  const userId = currentUser?.uid;

  useEffect(() => {
    if (!userId) return;
    const q = collection(db, `users/${userId}/recurringExpenses`);
    const unsubscribe = onSnapshot(q, (snap) => {
      setRecurringExpenses(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => unsubscribe();
  }, [userId]);

  const handleAddRecurring = async (expenseData) => {
    const parsedAmount = parseAmount(expenseData.amount);
    if (!expenseData.description.trim() || !parsedAmount) {
      showErrorAlert('Faltan datos', 'Ingresá una descripción y un monto mayor a cero.');
      return;
    }
    const newRecurring = {
      ...expenseData,
      description: expenseData.description.trim(),
      amount: parsedAmount,
      createdAt: new Date(),
    };
    try {
      await addDoc(collection(db, `users/${userId}/recurringExpenses`), newRecurring);
      showSuccessAlert('¡Plantilla de gasto creada!');
    } catch (error) {
      showOperationError(error);
    }
  };

  const handleDeleteRecurring = async (id) => {
    const result = await showConfirmDialog('¿Eliminar plantilla?', 'Esto no afectará los gastos que ya hayas registrado.');
    if (result.isConfirmed) {
      try {
        await deleteDoc(doc(db, `users/${userId}/recurringExpenses`, id));
        showSuccessAlert('Plantilla eliminada.');
      } catch (error) {
        showOperationError(error);
      }
    }
  };

  const handleLogExpense = async (recurringExpense) => {
    const newExpense = {
      description: recurringExpense.description,
      amount: recurringExpense.amount,
      category: recurringExpense.category,
      date: getTodayISO(), // Gasto registrado hoy (fecha local)
    };
    try {
      await addDoc(collection(db, `users/${userId}/expenses`), newExpense);
      showSuccessAlert('¡Gasto registrado con éxito!');
    } catch (error) {
      showOperationError(error);
    }
  };

  return (
    <div>
      <h1 className={styles.title}>Gastos Recurrentes</h1>
      <div className={styles.grid}>
        <div>
          <AddRecurringExpenseForm onAdd={handleAddRecurring} />
        </div>
        <div className={styles.expensesContainer}>
          {recurringExpenses.map(expense => (
            <RecurringExpenseCard
              key={expense.id}
              expense={expense}
              onLog={handleLogExpense}
              onDelete={handleDeleteRecurring}
            />
          ))}
        </div>
      </div>
    </div>
  );
}