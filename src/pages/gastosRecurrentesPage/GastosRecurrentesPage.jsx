import React from 'react';
import { useAuth } from '../../hooks/useAuth.js';
import { useFinanceData } from '../../hooks/useFinanceData.js';
import { COLLECTIONS, addItem, deleteItem } from '../../services/firestoreService.js';
import { showSuccessAlert, showErrorAlert, showConfirmDialog, showOperationError } from '../../utils/alerts.js';
import { getTodayISO, parseAmount } from '../../utils/helpers.js';
import styles from './GastosRecurrentesPage.module.css';
import AddRecurringExpenseForm from '../../components/addRecurringExpenseForm/AddRecurringExpenseForm.jsx';
import RecurringExpenseCard from '../../components/recurringExpenseCard/RecurringExpenseCard.jsx';

export default function GastosRecurrentesPage() {
  const { currentUser } = useAuth();
  const userId = currentUser?.uid;
  const { recurringExpenses } = useFinanceData();

  const handleAddRecurring = async (expenseData) => {
    const parsedAmount = parseAmount(expenseData.amount);
    if (!expenseData.description.trim() || !parsedAmount) {
      showErrorAlert('Faltan datos', 'Ingresá una descripción y un monto mayor a cero.');
      return;
    }
    try {
      await addItem(userId, COLLECTIONS.recurringExpenses, {
        ...expenseData,
        description: expenseData.description.trim(),
        amount: parsedAmount,
        createdAt: new Date(),
      });
      showSuccessAlert('¡Plantilla de gasto creada!');
    } catch (error) {
      showOperationError(error);
    }
  };

  const handleDeleteRecurring = async (id) => {
    const result = await showConfirmDialog('¿Eliminar plantilla?', 'Esto no afectará los gastos que ya hayas registrado.');
    if (!result.isConfirmed) return;
    try {
      await deleteItem(userId, COLLECTIONS.recurringExpenses, id);
      showSuccessAlert('Plantilla eliminada.');
    } catch (error) {
      showOperationError(error);
    }
  };

  const handleLogExpense = async (recurringExpense) => {
    try {
      await addItem(userId, COLLECTIONS.expenses, {
        description: recurringExpense.description,
        amount: recurringExpense.amount,
        category: recurringExpense.category,
        date: getTodayISO(), // Gasto registrado hoy (fecha local)
      });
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
