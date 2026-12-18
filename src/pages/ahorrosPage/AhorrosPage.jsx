import React from 'react';
import { useTranslation } from 'react-i18next';
import { useFinanceData } from '../../hooks/useFinanceData.js';
import { useCollectionActions } from '../../hooks/useCollectionActions.js';
import { COLLECTIONS, addItem, incrementField } from '../../services/firestoreService.js';
import { showSuccessAlert, showErrorAlert, showOperationError } from '../../utils/alerts.js';
import { parseAmount } from '../../utils/helpers.js';
import SavingsGoalCard from '../../components/savingsGoalCard/SavingsGoalCard.jsx';
import AddGoalForm from '../../components/addGoalForm/AddGoalForm.jsx';
import styles from './AhorrosPage.module.css';

export default function AhorrosPage() {
  const { t } = useTranslation();
  const { savingsGoals: goals, loaded } = useFinanceData();
  const { userId, confirmDelete } = useCollectionActions(COLLECTIONS.savingsGoals);

  // Cada handler devuelve true si se guardó, para que el formulario sepa si limpiar los campos.
  const handleAddGoal = async (goalName, targetAmount) => {
    const parsedTarget = parseAmount(targetAmount);
    if (!goalName.trim() || !parsedTarget) {
      showErrorAlert(t('form.missingDataTitle'), t('savings.missingGoal'));
      return false;
    }
    try {
      await addItem(userId, COLLECTIONS.savingsGoals, {
        name: goalName.trim(),
        targetAmount: parsedTarget,
        currentAmount: 0,
        createdAt: new Date(),
      });
      showSuccessAlert(t('savings.created'));
      return true;
    } catch (error) {
      showOperationError(error);
      return false;
    }
  };

  const handleDeleteGoal = (goalId) => confirmDelete(goalId, {
    title: t('savings.deleteTitle'),
    text: t('savings.deleteText'),
    successKey: 'savings.deleted',
  });

  const changeAmount = async (goalId, rawAmount, sign) => {
    const amount = parseAmount(rawAmount);
    if (!amount) {
      showErrorAlert(t('savings.invalidAmountTitle'), t('savings.invalidAmount'));
      return false;
    }
    if (sign < 0) {
      const goal = goals.find(g => g.id === goalId);
      if (!goal || amount > goal.currentAmount) {
        showErrorAlert(t('savings.invalidAmountTitle'), t('savings.withdrawTooMuch'));
        return false;
      }
    }
    try {
      await incrementField(userId, COLLECTIONS.savingsGoals, goalId, 'currentAmount', sign * amount);
      showSuccessAlert(t(sign > 0 ? 'savings.contributionAdded' : 'savings.withdrawn'));
      return true;
    } catch (error) {
      showOperationError(error);
      return false;
    }
  };

  return (
    <div>
      <h1 className={styles.title}>{t('savings.title')}</h1>
      <div className={styles.grid}>
        <div>
          <AddGoalForm onAddGoal={handleAddGoal} />
        </div>
        <div className={styles.goalsContainer}>
          {loaded.savingsGoals && goals.length === 0 && <p className={styles.empty}>{t('savings.empty')}</p>}
          {goals.map(goal => (
            <SavingsGoalCard
              key={goal.id}
              goal={goal}
              onDelete={handleDeleteGoal}
              onAddContribution={(id, amount) => changeAmount(id, amount, 1)}
              onWithdrawContribution={(id, amount) => changeAmount(id, amount, -1)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
