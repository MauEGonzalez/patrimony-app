import React, { useState, useMemo } from 'react';
import { useAuth } from '../../hooks/useAuth.js';
import { useFinanceData } from '../../hooks/useFinanceData.js';
import { COLLECTIONS, addItem, deleteItem, payDebt } from '../../services/firestoreService.js';
import { showSuccessAlert, showErrorAlert, showConfirmDialog, showOperationError } from '../../utils/alerts.js';
import { formatCurrency, getTodayISO, parseAmount, filterItems } from '../../utils/helpers.js';
import AddTransactionForm from '../../components/addTransactionForm/AddTransactionForm.jsx';
import ItemList from '../../components/itemList/ItemList.jsx';
import EditModal from '../../components/editModal/EditModal.jsx';
import FilterBar from '../../components/filterBar/FilterBar.jsx';
import styles from './DeudasPage.module.css';

export default function DeudasPage() {
  const { currentUser } = useAuth();
  const userId = currentUser?.uid;
  const { debts } = useFinanceData();
  const [filters, setFilters] = useState({ searchTerm: '', startDate: '', endDate: '' });
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [editingItem, setEditingItem] = useState(null);

  const filteredDebts = useMemo(() => filterItems(debts, filters, 'dueDate'), [debts, filters]);

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!userId) { showErrorAlert('Error', 'Refresca la página.'); return; }
    const parsedAmount = parseAmount(amount);
    if (!description.trim() || !parsedAmount || !dueDate) { showErrorAlert('Faltan datos', 'Completá todos los campos con un monto mayor a cero.'); return; }
    try {
      await addItem(userId, COLLECTIONS.debts, { description: description.trim(), amount: parsedAmount, dueDate });
      showSuccessAlert('¡Deuda añadida!');
      setDescription(''); setAmount(''); setDueDate('');
    } catch (error) {
      showOperationError(error);
    }
  };

  const handleDelete = async (type, id) => {
    if (!userId) return;
    const result = await showConfirmDialog('¿Estás seguro?', 'Esta acción no se puede deshacer.');
    if (!result.isConfirmed) return;
    try {
      await deleteItem(userId, COLLECTIONS.debts, id);
      showSuccessAlert('¡Eliminado!');
    } catch (error) {
      showOperationError(error);
    }
  };

  const handlePayDebt = async (debt) => {
    if (!userId) return;
    const result = await showConfirmDialog('¿Marcar como pagada?', `Esto creará un gasto por ${formatCurrency(debt.amount)} y eliminará la deuda.`);
    if (!result.isConfirmed) return;
    try {
      await payDebt(userId, debt.id, {
        description: `Pago: ${debt.description}`,
        amount: debt.amount,
        category: 'Pago de Deudas',
        date: getTodayISO(),
      });
      showSuccessAlert('¡Deuda pagada!');
    } catch (error) {
      showOperationError(error);
    }
  };

  const formProps = {
    formData: { formType: 'debt', description, amount, dueDate },
    handleFormChange: { setDescription, setAmount, setDueDate },
    handleFormSubmit
  };

  return (
    <>
      <div>
        <h1 className={styles.title}>Gestión de Deudas</h1>
        <div className={styles.grid}>
          <div>
            <AddTransactionForm {...formProps} />
          </div>
          <div className={styles.column}>
            <FilterBar filters={filters} setFilters={setFilters} />
            <ItemList title="Historial de Deudas" items={filteredDebts} type="debts" onDelete={handleDelete} onEdit={setEditingItem} onPay={handlePayDebt} color="yellow" isDebt={true} />
          </div>
        </div>
      </div>
      <EditModal
          isOpen={!!editingItem}
          onClose={() => setEditingItem(null)}
          item={editingItem}
          type="debts"
          userId={userId}
      />
    </>
  );
}
