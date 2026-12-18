import React, { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useFinanceData } from '../../hooks/useFinanceData.js';
import { usePremium } from '../../hooks/usePremium.js';
import { useCollectionActions } from '../../hooks/useCollectionActions.js';
import { COLLECTIONS, setItem } from '../../services/firestoreService.js';
import { DEFAULT_EXPENSE_CATEGORY, EXPENSE_CATEGORIES } from '../../constants/categories.js';
import { computeBudgetStatus } from '../../utils/budgets.js';
import { currentMonthKey, parseAmount } from '../../utils/helpers.js';
import { showErrorAlert, showOperationError, showSuccessAlert } from '../../utils/alerts.js';
import BudgetCard from '../../components/budgetCard/BudgetCard.jsx';
import PremiumLock from '../../components/premiumLock/PremiumLock.jsx';
import styles from './BudgetsPage.module.css';

export default function BudgetsPage() {
  const { t } = useTranslation();
  const { isPremium } = usePremium();
  const { budgets, expenses, loaded } = useFinanceData();
  const { userId, confirmDelete } = useCollectionActions(COLLECTIONS.budgets);
  const [category, setCategory] = useState(DEFAULT_EXPENSE_CATEGORY);
  const [amount, setAmount] = useState('');

  const statuses = useMemo(() => computeBudgetStatus(budgets, expenses, currentMonthKey()), [budgets, expenses]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const limit = parseAmount(amount);
    if (!limit) { showErrorAlert(t('form.missingDataTitle'), t('savings.invalidAmount')); return; }
    try {
      // Un presupuesto por categoría: el id del documento ES la categoría.
      await setItem(userId, COLLECTIONS.budgets, category, { category, amount: limit });
      showSuccessAlert(t('budgets.saved'));
      setAmount('');
    } catch (error) {
      showOperationError(error);
    }
  };

  return (
    <div>
      <div className={styles.pageHeader}>
        <h1 className={styles.title}>{t('budgets.title')}</h1>
        <p className={styles.subtitle}>{t('budgets.subtitle')}</p>
      </div>

      {!isPremium ? (
        <PremiumLock feature={t('budgets.title')} />
      ) : (
        <div className={styles.grid}>
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>{t('budgets.formTitle')}</h2>
            <form onSubmit={handleSubmit} className={styles.form} noValidate>
              <div>
                <label className={styles.label} htmlFor="budget-category">{t('common.category')}</label>
                <select id="budget-category" value={category} onChange={(e) => setCategory(e.target.value)} className={styles.input}>
                  {EXPENSE_CATEGORIES.map(cat => <option key={cat} value={cat}>{t(`categories.${cat}`)}</option>)}
                </select>
              </div>
              <div>
                <label className={styles.label} htmlFor="budget-amount">{t('budgets.limit')}</label>
                <input id="budget-amount" type="number" inputMode="decimal" min="0.01" step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className={styles.input} placeholder="50000" />
              </div>
              <p className={styles.note}>{t('budgets.existsNote')}</p>
              <button type="submit" className={styles.button}>{t('budgets.saveButton')}</button>
            </form>
          </div>
          <div className={styles.list}>
            {loaded.budgets && statuses.length === 0 && <p className={styles.empty}>{t('budgets.empty')}</p>}
            {statuses.map(status => (
              <BudgetCard
                key={status.id}
                budget={status}
                onDelete={(id) => confirmDelete(id, { successKey: 'budgets.deleted' })}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
