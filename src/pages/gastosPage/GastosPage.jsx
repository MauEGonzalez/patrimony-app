import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useFinanceData } from '../../hooks/useFinanceData.js';
import { useProfile } from '../../hooks/useProfile.js';
import { useTransactionForm } from '../../hooks/useTransactionForm.js';
import { useCollectionActions } from '../../hooks/useCollectionActions.js';
import { COLLECTIONS } from '../../services/firestoreService.js';
import { filterItems } from '../../utils/helpers.js';
import ExpensesChart from '../../components/expensesChart/ExpensesChart.jsx';
import AddTransactionForm from '../../components/addTransactionForm/AddTransactionForm.jsx';
import ItemList from '../../components/itemList/ItemList.jsx';
import EditModal from '../../components/editModal/EditModal.jsx';
import FilterBar from '../../components/filterBar/FilterBar.jsx';
import ExportMenu from '../../components/exportMenu/ExportMenu.jsx';
import styles from './GastosPage.module.css';

const EMPTY_FILTERS = { searchTerm: '', startDate: '', endDate: '' };

export default function GastosPage() {
  const { t } = useTranslation();
  const { expenses, loaded } = useFinanceData();
  const { currency } = useProfile();
  const form = useTransactionForm('expense', currency);
  const { submitForm, confirmDelete } = useCollectionActions(COLLECTIONS.expenses);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [editingItem, setEditingItem] = useState(null);

  const filteredExpenses = useMemo(() => filterItems(expenses, filters, 'date'), [expenses, filters]);

  const chartData = useMemo(() => {
    const totals = filteredExpenses.reduce((acc, { category, amount }) => {
      acc[category] = (acc[category] || 0) + amount;
      return acc;
    }, {});
    return Object.entries(totals).map(([key, value]) => ({ key, name: t(`categories.${key}`, { defaultValue: key }), value }));
  }, [filteredExpenses, t]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (await submitForm(form, { successKey: 'expenses.added' })) form.reset();
  };

  return (
    <>
      <h1 className={styles.title}>{t('expenses.title')}</h1>
      <div className={styles.grid}>
        <div className={styles.column}>
          <AddTransactionForm form={form} onSubmit={handleSubmit} />
          <ExpensesChart data={chartData} />
        </div>
        <div className={styles.column}>
          <FilterBar filters={filters} setFilters={setFilters} />
          <ItemList
            title={t('expenses.history')}
            items={filteredExpenses}
            type="expenses"
            onDelete={(id) => confirmDelete(id)}
            onEdit={setEditingItem}
            loading={!loaded.expenses}
            color="red"
            actions={<ExportMenu type="expenses" items={filteredExpenses} title={t('expenses.history')} />}
          />
        </div>
      </div>
      <EditModal item={editingItem} type="expenses" onClose={() => setEditingItem(null)} />
    </>
  );
}
