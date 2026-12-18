import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useProfile } from '../../hooks/useProfile.js';
import { TrashIcon } from '../icons/Icons';
import styles from './SavingsGoalCard.module.css';

export default function SavingsGoalCard({ goal, onDelete, onAddContribution, onWithdrawContribution }) {
  const { t } = useTranslation();
  const { formatMoney } = useProfile();
  const [contribution, setContribution] = useState('');
  const [withdrawal, setWithdrawal] = useState('');

  const progress = goal.targetAmount > 0
    ? Math.min((goal.currentAmount / goal.targetAmount) * 100, 100)
    : 0;

  const handleAddClick = async () => {
    if (await onAddContribution(goal.id, contribution)) setContribution('');
  };

  const handleWithdrawClick = async () => {
    if (await onWithdrawContribution(goal.id, withdrawal)) setWithdrawal('');
  };

  return (
    <div className={styles.card}>
      <div className={styles.header}>
        <h3 className={styles.goalName}>{goal.name}</h3>
        <button type="button" onClick={() => onDelete(goal.id)} className={styles.deleteButton} title={t('common.delete')} aria-label={t('common.delete')}>
          <TrashIcon />
        </button>
      </div>

      <div>
        <div className={styles.amounts}>
          <span className={styles.currentAmount}>{formatMoney(goal.currentAmount)}</span>
          <span>{t('savings.of', { amount: formatMoney(goal.targetAmount) })}</span>
        </div>
        <div className={styles.progressBarContainer} role="progressbar" aria-valuenow={Math.round(progress)} aria-valuemin={0} aria-valuemax={100}>
          <div className={styles.progressBar} style={{ width: `${progress}%` }}></div>
        </div>
      </div>

      <div className={styles.actions}>
        <input
          type="number"
          inputMode="decimal"
          min="0.01"
          step="0.01"
          value={contribution}
          onChange={(e) => setContribution(e.target.value)}
          className={styles.input}
          placeholder={t('savings.addPlaceholder')}
          aria-label={t('savings.addPlaceholder')}
        />
        <button type="button" onClick={handleAddClick} className={styles.button}>{t('savings.addButton')}</button>
      </div>

      <div className={styles.actions}>
        <input
          type="number"
          inputMode="decimal"
          min="0.01"
          step="0.01"
          value={withdrawal}
          onChange={(e) => setWithdrawal(e.target.value)}
          className={styles.input}
          placeholder={t('savings.withdrawPlaceholder')}
          aria-label={t('savings.withdrawPlaceholder')}
        />
        <button type="button" onClick={handleWithdrawClick} className={`${styles.button} ${styles.withdrawButton}`}>{t('savings.withdrawButton')}</button>
      </div>
    </div>
  );
}
