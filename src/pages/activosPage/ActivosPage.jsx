import React, { useState, useMemo } from 'react';
import { useAuth } from '../../hooks/useAuth.js';
import { useFinanceData } from '../../hooks/useFinanceData.js';
import { COLLECTIONS, addItem, deleteItem } from '../../services/firestoreService.js';
import { formatCurrency, parseAmount, filterItems, sumAmounts } from '../../utils/helpers.js';
import { showSuccessAlert, showErrorAlert, showConfirmDialog, showOperationError } from '../../utils/alerts.js';
import AddTransactionForm from '../../components/addTransactionForm/AddTransactionForm.jsx';
import ItemList from '../../components/itemList/ItemList.jsx';
import EditModal from '../../components/editModal/EditModal.jsx';
import FilterBar from '../../components/filterBar/FilterBar.jsx';
import styles from './ActivosPage.module.css';

export default function ActivosPage() {
  const { currentUser } = useAuth();
  const userId = currentUser?.uid;
  const { assets } = useFinanceData();

  // Los activos no tienen fecha: solo se filtra por descripción
  const [filters, setFilters] = useState({ searchTerm: '', startDate: '', endDate: '' });
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Vehículo');
  const [editingItem, setEditingItem] = useState(null);

  const filteredAssets = useMemo(() => filterItems(assets, filters, null), [assets, filters]);
  const totalAssets = useMemo(() => sumAmounts(assets), [assets]);

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!userId) { showErrorAlert('Error', 'Refresca la página.'); return; }
    const parsedAmount = parseAmount(amount);
    if (!description.trim() || !parsedAmount) { showErrorAlert('Faltan datos', 'Ingresá una descripción y un valor mayor a cero.'); return; }
    try {
      await addItem(userId, COLLECTIONS.assets, { description: description.trim(), amount: parsedAmount, category });
      showSuccessAlert('¡Activo añadido!');
      setDescription(''); setAmount(''); setCategory('Vehículo');
    } catch (error) {
      showOperationError(error);
    }
  };

  const handleDelete = async (type, id) => {
    if (!userId) return;
    const result = await showConfirmDialog('¿Estás seguro?', 'Esta acción no se puede deshacer.');
    if (!result.isConfirmed) return;
    try {
      await deleteItem(userId, COLLECTIONS.assets, id);
      showSuccessAlert('¡Eliminado!');
    } catch (error) {
      showOperationError(error);
    }
  };

  const formProps = {
    formData: { formType: 'asset', description, amount, category },
    handleFormChange: { setDescription, setAmount, setCategory },
    handleFormSubmit
  };

  return (
    <>
      <div>
        <div className={styles.pageHeader}>
          <h1 className={styles.title}>Gestión de Activos</h1>
          <p>Añade los bienes de valor que posees para calcular tu patrimonio neto.</p>
        </div>
        <div className={styles.grid}>
          <div className={styles.column}>
            <AddTransactionForm {...formProps} />
            <div className={styles.card}>
              <h2 className={styles.cardTitle}>Total de Activos</h2>
              <p className={styles.totalAmount}>{formatCurrency(totalAssets)}</p>
            </div>
          </div>
          <div className={styles.column}>
            <FilterBar filters={filters} setFilters={setFilters} />
            <ItemList title="Mis Activos" items={filteredAssets} type="assets" onDelete={handleDelete} onEdit={setEditingItem} color="blue" isAsset={true} />
          </div>
        </div>
      </div>
      <EditModal
          isOpen={!!editingItem}
          onClose={() => setEditingItem(null)}
          item={editingItem}
          type="assets"
          userId={userId}
      />
    </>
  );
}
