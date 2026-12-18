import React from 'react';
import { useTranslation } from 'react-i18next';
import { useProfile } from '../../hooks/useProfile.js';
import { TrashIcon } from '../icons/Icons.jsx';
import styles from './BudgetCard.module.css';

/** @param {ReturnType<import('../../utils/budgets.js').computeBudgetStatus>[number]} budget */
export default function BudgetCard({ budget, onDelete }) {
  const { t } = useTranslation();
  const { formatMoney } = useProfile();
  const { category, spent, limit, remaining, percent, status } = budget;

  return (
    <div className={`${styles.card} ${styles[status]}`}>
      <div className={styles.header}>
        <h3 className={styles.category}>{t(`categories.${category}`, { defaultValue: category })}</h3>
        <button type="button" onClick={() => onDelete(budget.id)} className={styles.deleteButton} title={t('common.delete')} aria-label={t('common.delete')}>
          <TrashIcon />
        </button>
      </div>
      <p className={styles.amounts}>{t('budgets.spent', { spent: formatMoney(spent), limit: formatMoney(limit) })}</p>
      <div className={styles.track} role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100}>
        <div className={styles.bar} style={{ width: `${Math.min(percent, 100)}%` }} />
      </div>
      <p className={styles.footer}>
        <span>{percent}%</span>
        <span>
          {remaining >= 0
            ? t('budgets.remaining', { amount: formatMoney(remaining) })
            : t('budgets.exceeded', { amount: formatMoney(-remaining) })}
        </span>
      </p>
    </div>
  );
}
