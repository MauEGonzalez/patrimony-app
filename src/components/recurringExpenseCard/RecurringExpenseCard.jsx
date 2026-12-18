import React from 'react';
import { useTranslation } from 'react-i18next';
import { useProfile } from '../../hooks/useProfile.js';
import { TrashIcon } from '../icons/Icons';
import styles from './RecurringExpenseCard.module.css';

export default function RecurringExpenseCard({ expense, onLog, onDelete }) {
  const { t } = useTranslation();
  const { formatMoney, formatDate } = useProfile();

  return (
    <div className={styles.card}>
      <div>
        <div className={styles.header}>
          <h3 className={styles.description}>{expense.description}</h3>
          <span className={styles.amount}>{formatMoney(expense.amount)}</span>
        </div>
        <div className={styles.details}>
          <span className={styles.category}>{t(`categories.${expense.category}`, { defaultValue: expense.category })}</span>
          <span>{t(`frequencies.${expense.frequency}`, { defaultValue: expense.frequency })}</span>
        </div>
        {expense.autoLog && expense.nextDate && (
          <p className={styles.autoBadge}>{t('recurring.autoBadge', { date: formatDate(expense.nextDate) })}</p>
        )}
      </div>

      <div className={styles.actions}>
        <button type="button" onClick={() => onLog(expense)} className={styles.logButton}>
          {t('recurring.logToday')}
        </button>
        <button type="button" onClick={() => onDelete(expense.id)} className={styles.deleteButton} title={t('common.delete')} aria-label={t('common.delete')}>
          <TrashIcon />
        </button>
      </div>
    </div>
  );
}
