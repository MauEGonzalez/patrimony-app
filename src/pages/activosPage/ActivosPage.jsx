import React, { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useFinanceData } from '../../hooks/useFinanceData.js';
import { useProfile } from '../../hooks/useProfile.js';
import { useTransactionForm } from '../../hooks/useTransactionForm.js';
import { useCollectionActions } from '../../hooks/useCollectionActions.js';
import { COLLECTIONS } from '../../services/firestoreService.js';
import { filterItems, sumAmounts } from '../../utils/helpers.js';
import AddTransactionForm from '../../components/addTransactionForm/AddTransactionForm.jsx';
import ItemList from '../../components/itemList/ItemList.jsx';
import EditModal from '../../components/editModal/EditModal.jsx';
import FilterBar from '../../components/filterBar/FilterBar.jsx';
import ExportMenu from '../../components/exportMenu/ExportMenu.jsx';
import styles from './ActivosPage.module.css';

const EMPTY_FILTERS = { searchTerm: '', startDate: '', endDate: '' };

export default function ActivosPage() {
  const { t } = useTranslation();
  const { assets, loaded } = useFinanceData();
  const { currency, formatMoney } = useProfile();
  const form = useTransactionForm('asset', currency);
  const { submitForm, confirmDelete } = useCollectionActions(COLLECTIONS.assets);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [editingItem, setEditingItem] = useState(null);

  // Los activos no tienen fecha: solo se filtra por descripción
  const filteredAssets = useMemo(() => filterItems(assets, filters, null), [assets, filters]);
  const totalAssets = useMemo(() => sumAmounts(assets), [assets]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (await submitForm(form, { successKey: 'assets.added' })) form.reset();
  };

  return (
    <>
      <div className={styles.pageHeader}>
        <h1 className={styles.title}>{t('assets.title')}</h1>
        <p>{t('assets.subtitle')}</p>
      </div>
      <div className={styles.grid}>
        <div className={styles.column}>
          <AddTransactionForm form={form} onSubmit={handleSubmit} />
          <div className={styles.card}>
            <h2 className={styles.cardTitle}>{t('assets.total')}</h2>
            <p className={styles.totalAmount}>{formatMoney(totalAssets)}</p>
          </div>
        </div>
        <div className={styles.column}>
          <FilterBar filters={filters} setFilters={setFilters} showDates={false} />
          <ItemList
            title={t('assets.mine')}
            items={filteredAssets}
            type="assets"
            onDelete={(id) => confirmDelete(id)}
            onEdit={setEditingItem}
            loading={!loaded.assets}
            color="blue"
            isAsset
            actions={<ExportMenu type="assets" items={filteredAssets} title={t('assets.mine')} />}
          />
        </div>
      </div>
      <EditModal item={editingItem} type="assets" onClose={() => setEditingItem(null)} />
    </>
  );
}
