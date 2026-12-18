import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './AddGoalForm.module.css';

export default function AddGoalForm({ onAddGoal }) {
  const { t } = useTranslation();
  const [goalName, setGoalName] = useState('');
  const [targetAmount, setTargetAmount] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Solo limpiamos si se guardó: si falta un dato, el usuario no pierde lo que escribió.
    if (await onAddGoal(goalName, targetAmount)) {
      setGoalName('');
      setTargetAmount('');
    }
  };

  return (
    <div className={styles.card}>
      <h2 className={styles.title}>{t('savings.newGoal')}</h2>
      <form onSubmit={handleSubmit} className={styles.form} noValidate>
        <div>
          <label htmlFor="goalName" className={styles.label}>{t('savings.goalName')}</label>
          <input
            type="text"
            id="goalName"
            value={goalName}
            onChange={(e) => setGoalName(e.target.value)}
            className={styles.input}
            placeholder={t('savings.goalNamePlaceholder')}
          />
        </div>
        <div>
          <label htmlFor="targetAmount" className={styles.label}>{t('savings.target')}</label>
          <input
            type="number"
            min="0.01"
            step="0.01"
            id="targetAmount"
            value={targetAmount}
            onChange={(e) => setTargetAmount(e.target.value)}
            className={styles.input}
            placeholder="500000"
          />
        </div>
        <button type="submit" className={styles.button}>{t('savings.create')}</button>
      </form>
    </div>
  );
}