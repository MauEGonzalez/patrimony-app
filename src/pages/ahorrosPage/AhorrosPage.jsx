import React from 'react';
import { useAuth } from '../../hooks/useAuth.js';
import { useFinanceData } from '../../hooks/useFinanceData.js';
import { COLLECTIONS, addItem, deleteItem, incrementField } from '../../services/firestoreService.js';
import { showSuccessAlert, showErrorAlert, showConfirmDialog, showOperationError } from '../../utils/alerts.js';
import { parseAmount } from '../../utils/helpers.js';
import styles from './AhorrosPage.module.css';
import SavingsGoalCard from '../../components/savingsGoalCard/SavingsGoalCard.jsx';
import AddGoalForm from '../../components/addGoalForm/AddGoalForm.jsx';

export default function AhorrosPage() {
  const { currentUser } = useAuth();
  const userId = currentUser?.uid;
  const { savingsGoals: goals } = useFinanceData();

  const handleAddGoal = async (goalName, targetAmount) => {
    const parsedTarget = parseAmount(targetAmount);
    if (!goalName.trim() || !parsedTarget) {
      showErrorAlert('Faltan datos', 'Ingresá un nombre y un monto objetivo mayor a cero.');
      return;
    }
    try {
      await addItem(userId, COLLECTIONS.savingsGoals, {
        name: goalName.trim(),
        targetAmount: parsedTarget,
        currentAmount: 0,
        createdAt: new Date(),
      });
      showSuccessAlert('¡Objetivo creado!');
    } catch (error) {
      showOperationError(error);
    }
  };

  const handleDeleteGoal = async (goalId) => {
    const result = await showConfirmDialog('¿Eliminar objetivo?', 'Perderás todo el progreso de ahorro para esta meta.');
    if (!result.isConfirmed) return;
    try {
      await deleteItem(userId, COLLECTIONS.savingsGoals, goalId);
      showSuccessAlert('Objetivo eliminado.');
    } catch (error) {
      showOperationError(error);
    }
  };

  const handleAddContribution = async (goalId, amount) => {
    const parsedAmount = parseAmount(amount);
    if (!parsedAmount) {
      showErrorAlert('Monto inválido', 'Ingresá un monto mayor a cero para añadir.');
      return;
    }
    try {
      await incrementField(userId, COLLECTIONS.savingsGoals, goalId, 'currentAmount', parsedAmount);
      showSuccessAlert('¡Ahorro añadido!');
    } catch (error) {
      showOperationError(error);
    }
  };

  const handleWithdrawContribution = async (goalId, amount) => {
    const withdrawalAmount = parseAmount(amount);
    if (!withdrawalAmount) {
      showErrorAlert('Monto inválido', 'Ingresá un monto mayor a cero para retirar.');
      return;
    }
    const goal = goals.find(g => g.id === goalId);
    if (!goal || withdrawalAmount > goal.currentAmount) {
      showErrorAlert('Monto inválido', 'No puedes retirar más de lo que tienes ahorrado.');
      return;
    }
    try {
      await incrementField(userId, COLLECTIONS.savingsGoals, goalId, 'currentAmount', -withdrawalAmount);
      showSuccessAlert('¡Ahorro retirado!');
    } catch (error) {
      showOperationError(error);
    }
  };

  return (
    <div>
      <h1 className={styles.title}>Objetivos de Ahorro</h1>
      <div className={styles.grid}>
        <div>
          <AddGoalForm onAddGoal={handleAddGoal} />
        </div>
        <div className={styles.goalsContainer}>
          {goals.map(goal => (
            <SavingsGoalCard
              key={goal.id}
              goal={goal}
              onDelete={handleDeleteGoal}
              onAddContribution={handleAddContribution}
              onWithdrawContribution={handleWithdrawContribution}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
