import React, { useEffect } from 'react';
import { useProfile } from '../../hooks/useProfile.js';
import { useTransactionForm } from '../../hooks/useTransactionForm.js';
import { useCollectionActions } from '../../hooks/useCollectionActions.js';
import AddTransactionForm from '../addTransactionForm/AddTransactionForm.jsx';
import styles from './EditModal.module.css';

// Colección de Firestore → tipo de formulario
const FORM_TYPES = { incomes: 'income', expenses: 'expense', debts: 'debt', assets: 'asset' };

function EditForm({ item, type, onClose }) {
  const { currency } = useProfile();
  const form = useTransactionForm(FORM_TYPES[type], currency, item);
  const { submitForm } = useCollectionActions(type);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (await submitForm(form, { itemId: item.id })) onClose();
  };

  return <AddTransactionForm form={form} onSubmit={handleSubmit} isEditing />;
}

/**
 * Modal de edición. Se cierra con Escape o tocando afuera.
 * @param {object|null} item movimiento a editar (null = cerrado)
 * @param {'incomes'|'expenses'|'debts'|'assets'} type colección
 */
export default function EditModal({ item, type, onClose }) {
  useEffect(() => {
    if (!item) return undefined;
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [item, onClose]);

  if (!item) return null;

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div className={styles.modal} onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        {/* key: al abrir otro ítem, el formulario arranca de cero con sus datos */}
        <EditForm key={item.id} item={item} type={type} onClose={onClose} />
      </div>
    </div>
  );
}
