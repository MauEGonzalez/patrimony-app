import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useFinanceData } from '../../hooks/useFinanceData.js';
import { useProfile } from '../../hooks/useProfile.js';
import { useTransactionForm } from '../../hooks/useTransactionForm.js';
import { useCollectionActions } from '../../hooks/useCollectionActions.js';
import { COLLECTIONS } from '../../services/firestoreService.js';
import { filterItems } from '../../utils/helpers.js';
import AddTransactionForm from '../../components/addTransactionForm/AddTransactionForm.jsx';
import ItemList from '../../components/itemList/ItemList.jsx';
import EditModal from '../../components/editModal/EditModal.jsx';
import FilterBar from '../../components/filterBar/FilterBar.jsx';
import ExportMenu from '../../components/exportMenu/ExportMenu.jsx';
import styles from './IngresosPage.module.css';

const EMPTY_FILTERS = { searchTerm: '', startDate: '', endDate: '' };

export default function IngresosPage() {
  const { t } = useTranslation();
  const { incomes, loaded } = useFinanceData();
  const { currency } = useProfile();
  const form = useTransactionForm('income', currency);
  const { submitForm, confirmDelete } = useCollectionActions(COLLECTIONS.incomes);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [editingItem, setEditingItem] = useState(null);

  const filteredIncomes = useMemo(() => filterItems(incomes, filters, 'date'), [incomes, filters]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (await submitForm(form, { successKey: 'incomes.added' })) form.reset();
  };

  return (
    <>
      <h1 className={styles.title}>{t('incomes.title')}</h1>
      <div className={styles.grid}>
        <div>
          <AddTransactionForm form={form} onSubmit={handleSubmit} />
        </div>
        <div className={styles.column}>
          <FilterBar filters={filters} setFilters={setFilters} />
          <ItemList
            title={t('incomes.history')}
            items={filteredIncomes}
            type="incomes"
            onDelete={(id) => confirmDelete(id)}
            onEdit={setEditingItem}
            loading={!loaded.incomes}
            color="green"
            actions={<ExportMenu type="incomes" items={filteredIncomes} title={t('incomes.history')} />}
          />
        </div>
      </div>
      <EditModal item={editingItem} type="incomes" onClose={() => setEditingItem(null)} />
    </>
  );
}
