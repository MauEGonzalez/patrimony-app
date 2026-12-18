import React, { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useProfile } from '../../hooks/useProfile.js';
import { useTransactionForm } from '../../hooks/useTransactionForm.js';
import { useCollectionActions } from '../../hooks/useCollectionActions.js';
import { COLLECTIONS } from '../../services/firestoreService.js';
import AddTransactionForm from '../addTransactionForm/AddTransactionForm.jsx';
import { XIcon } from '../icons/Icons';
import styles from './QuickAdd.module.css';

const TYPES = [
  { id: 'expense', collection: COLLECTIONS.expenses, labelKey: 'form.typeExpense', successKey: 'expenses.added' },
  { id: 'income', collection: COLLECTIONS.incomes, labelKey: 'form.typeIncome', successKey: 'incomes.added' },
  { id: 'debt', collection: COLLECTIONS.debts, labelKey: 'form.typeDebt', successKey: 'debts.added' },
];

function QuickAddForm({ type, onDone }) {
  const { currency } = useProfile();
  const form = useTransactionForm(type.id, currency);
  const { submitForm } = useCollectionActions(type.collection);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (await submitForm(form, { successKey: type.successKey })) onDone();
  };

  return <AddTransactionForm form={form} onSubmit={handleSubmit} compact />;
}

/** Carga rápida desde el botón + del celular: gasto, ingreso o deuda sin cambiar de pantalla. */
export default function QuickAdd({ isOpen, onClose }) {
  const { t } = useTranslation();
  const [typeId, setTypeId] = useState('expense');
  const type = TYPES.find(item => item.id === typeId);

  useEffect(() => {
    if (!isOpen) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.sheet} role="dialog" aria-modal="true" aria-label={t('nav.quickAdd')} onClick={(e) => e.stopPropagation()}>
        <div className={styles.header}>
          <div className={styles.tabs} role="tablist">
            {TYPES.map(item => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={item.id === typeId}
                className={`${styles.tab} ${item.id === typeId ? styles.selected : ''}`}
                onClick={() => setTypeId(item.id)}
              >
                {t(item.labelKey)}
              </button>
            ))}
          </div>
          <button type="button" className={styles.close} onClick={onClose} aria-label={t('common.cancel')}><XIcon /></button>
        </div>
        {/* key: al cambiar de tipo, el formulario arranca limpio */}
        <QuickAddForm key={type.id} type={type} onDone={onClose} />
      </div>
    </div>
  );
}
