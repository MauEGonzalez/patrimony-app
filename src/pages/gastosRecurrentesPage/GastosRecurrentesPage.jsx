import React from 'react';
import { useTranslation } from 'react-i18next';
import { useFinanceData } from '../../hooks/useFinanceData.js';
import { usePremium } from '../../hooks/usePremium.js';
import { useCollectionActions } from '../../hooks/useCollectionActions.js';
import { COLLECTIONS, addItem } from '../../services/firestoreService.js';
import { showSuccessAlert, showErrorAlert, showOperationError } from '../../utils/alerts.js';
import { getTodayISO, parseAmount } from '../../utils/helpers.js';
import AddRecurringExpenseForm from '../../components/addRecurringExpenseForm/AddRecurringExpenseForm.jsx';
import RecurringExpenseCard from '../../components/recurringExpenseCard/RecurringExpenseCard.jsx';
import styles from './GastosRecurrentesPage.module.css';

export default function GastosRecurrentesPage() {
  const { t } = useTranslation();
  const { recurringExpenses, loaded } = useFinanceData();
  const { isPremium } = usePremium();
  const { userId, confirmDelete } = useCollectionActions(COLLECTIONS.recurringExpenses);

  const handleAddRecurring = async ({ description, amount, category, frequency, autoLog, firstDate }) => {
    const parsedAmount = parseAmount(amount);
    if (!description.trim() || !parsedAmount) {
      showErrorAlert(t('form.missingDataTitle'), t('form.missingDescriptionAmount'));
      return false;
    }
    const isAuto = isPremium && autoLog;
    if (isAuto && !firstDate) {
      showErrorAlert(t('form.missingDataTitle'), t('recurring.missingFirstDate'));
      return false;
    }
    try {
      await addItem(userId, COLLECTIONS.recurringExpenses, {
        description: description.trim(),
        amount: parsedAmount,
        category,
        frequency,
        autoLog: isAuto,
        // nextDate: próxima fecha a registrar. anchorDay: día original, para que los mensuales no se "corran"
        nextDate: isAuto ? firstDate : null,
        anchorDay: isAuto ? Number(firstDate.slice(8, 10)) : null,
        createdAt: new Date(),
      });
      showSuccessAlert(t('recurring.created'));
      return true;
    } catch (error) {
      showOperationError(error);
      return false;
    }
  };

  const handleDeleteRecurring = (id) => confirmDelete(id, {
    title: t('recurring.deleteTitle'),
    text: t('recurring.deleteText'),
    successKey: 'recurring.deleted',
  });

  const handleLogExpense = async (template) => {
    try {
      await addItem(userId, COLLECTIONS.expenses, {
        description: template.description,
        amount: template.amount,
        category: template.category,
        date: getTodayISO(),
      });
      showSuccessAlert(t('recurring.logged'));
    } catch (error) {
      showOperationError(error);
    }
  };

  return (
    <div>
      <h1 className={styles.title}>{t('recurring.title')}</h1>
      <div className={styles.grid}>
        <div>
          <AddRecurringExpenseForm onAdd={handleAddRecurring} />
        </div>
        <div className={styles.expensesContainer}>
          {loaded.recurringExpenses && recurringExpenses.length === 0 && <p className={styles.empty}>{t('recurring.empty')}</p>}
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
