import React, { useState, useMemo } from 'react';
import { useAuth } from '../../hooks/useAuth.js';
import { useFinanceData } from '../../hooks/useFinanceData.js';
import { COLLECTIONS, addItem, deleteItem } from '../../services/firestoreService.js';
import { showSuccessAlert, showErrorAlert, showConfirmDialog, showOperationError } from '../../utils/alerts.js';
import { getTodayISO, parseAmount, filterItems } from '../../utils/helpers.js';
import AddTransactionForm from '../../components/addTransactionForm/AddTransactionForm.jsx';
import ItemList from '../../components/itemList/ItemList.jsx';
import EditModal from '../../components/editModal/EditModal.jsx';
import FilterBar from '../../components/filterBar/FilterBar.jsx';
import styles from './IngresosPage.module.css';

export default function IngresosPage() {
  const { currentUser } = useAuth();
  const userId = currentUser?.uid;
  const { incomes } = useFinanceData();
  const [filters, setFilters] = useState({ searchTerm: '', startDate: '', endDate: '' });
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(getTodayISO);
  const [editingItem, setEditingItem] = useState(null);

  const filteredIncomes = useMemo(() => filterItems(incomes, filters, 'date'), [incomes, filters]);

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!userId) { showErrorAlert('Error', 'Refresca la página.'); return; }
    const parsedAmount = parseAmount(amount);
    if (!description.trim() || !parsedAmount) { showErrorAlert('Faltan datos', 'Ingresá una descripción y un monto mayor a cero.'); return; }
    try {
      await addItem(userId, COLLECTIONS.incomes, { description: description.trim(), amount: parsedAmount, date });
      showSuccessAlert('¡Ingreso añadido!');
      setDescription(''); setAmount('');
    } catch (error) {
      showOperationError(error);
    }
  };

  const handleDelete = async (type, id) => {
    if (!userId) return;
    const result = await showConfirmDialog('¿Estás seguro?', 'Esta acción no se puede deshacer.');
    if (!result.isConfirmed) return;
    try {
      await deleteItem(userId, COLLECTIONS.incomes, id);
      showSuccessAlert('¡Eliminado!');
    } catch (error) {
      showOperationError(error);
    }
  };

  const formProps = {
    formData: { formType: 'income', description, amount, date },
    handleFormChange: { setDescription, setAmount, setDate },
    handleFormSubmit
  };

  return (
    <>
      <div>
        <h1 className={styles.title}>Gestión de Ingresos</h1>
        <div className={styles.grid}>
          <div>
            <AddTransactionForm {...formProps} />
          </div>
          <div className={styles.column}>
            <FilterBar filters={filters} setFilters={setFilters} />
            <ItemList title="Historial de Ingresos" items={filteredIncomes} type="incomes" onDelete={handleDelete} onEdit={setEditingItem} color="green" />
          </div>
        </div>
      </div>
      <EditModal
          isOpen={!!editingItem}
          onClose={() => setEditingItem(null)}
          item={editingItem}
          type="incomes"
          userId={userId}
      />
    </>
  );
}
