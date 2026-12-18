import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useFinanceData } from '../../hooks/useFinanceData.js';
import { useProfile } from '../../hooks/useProfile.js';
import { useTransactionForm } from '../../hooks/useTransactionForm.js';
import { useCollectionActions } from '../../hooks/useCollectionActions.js';
import { COLLECTIONS, payDebt } from '../../services/firestoreService.js';
import { DEBT_PAYMENT_CATEGORY } from '../../constants/categories.js';
import { showSuccessAlert, showConfirmDialog, showOperationError } from '../../utils/alerts.js';
import { getTodayISO, filterItems } from '../../utils/helpers.js';
import AddTransactionForm from '../../components/addTransactionForm/AddTransactionForm.jsx';
import ItemList from '../../components/itemList/ItemList.jsx';
import EditModal from '../../components/editModal/EditModal.jsx';
import FilterBar from '../../components/filterBar/FilterBar.jsx';
import ExportMenu from '../../components/exportMenu/ExportMenu.jsx';
import styles from './DeudasPage.module.css';

const EMPTY_FILTERS = { searchTerm: '', startDate: '', endDate: '' };

export default function DeudasPage() {
  const { t } = useTranslation();
  const { debts, loaded } = useFinanceData();
  const { currency, formatMoney } = useProfile();
  const form = useTransactionForm('debt', currency);
  const { userId, submitForm, confirmDelete } = useCollectionActions(COLLECTIONS.debts);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [editingItem, setEditingItem] = useState(null);

  const filteredDebts = useMemo(() => filterItems(debts, filters, 'dueDate'), [debts, filters]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (await submitForm(form, { successKey: 'debts.added' })) form.reset();
  };

  const handlePayDebt = async (debt) => {
    if (!userId) return;
    const { isConfirmed } = await showConfirmDialog(
      t('debts.payConfirmTitle'),
      t('debts.payConfirmText', { amount: formatMoney(debt.amount) }),
      t('debts.payConfirmButton'),
    );
    if (!isConfirmed) return;
    try {
      await payDebt(userId, debt.id, {
        description: t('debts.paymentDescription', { description: debt.description }),
        amount: debt.amount,
        category: DEBT_PAYMENT_CATEGORY,
        date: getTodayISO(),
        // Si la deuda era en otra moneda, el gasto conserva el monto original
        originalAmount: debt.originalAmount ?? null,
        originalCurrency: debt.originalCurrency ?? null,
        exchangeRate: debt.exchangeRate ?? null,
        rateVariant: debt.rateVariant ?? null,
      });
      showSuccessAlert(t('debts.paid'));
    } catch (error) {
      showOperationError(error);
    }
  };

  return (
    <>
      <h1 className={styles.title}>{t('debts.title')}</h1>
      <div className={styles.grid}>
        <div>
          <AddTransactionForm form={form} onSubmit={handleSubmit} />
        </div>
        <div className={styles.column}>
          <FilterBar filters={filters} setFilters={setFilters} />
          <ItemList
            title={t('debts.history')}
            items={filteredDebts}
            type="debts"
            onDelete={(id) => confirmDelete(id)}
            onEdit={setEditingItem}
            loading={!loaded.debts}
            onPay={handlePayDebt}
            color="yellow"
            isDebt
            actions={<ExportMenu type="debts" items={filteredDebts} title={t('debts.history')} />}
          />
        </div>
      </div>
      <EditModal item={editingItem} type="debts" onClose={() => setEditingItem(null)} />
    </>
  );
}
