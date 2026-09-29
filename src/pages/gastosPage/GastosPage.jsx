import React, { useState, useMemo } from 'react';
import { useAuth } from '../../hooks/useAuth.js';
import { useFinanceData } from '../../hooks/useFinanceData.js';
import { COLLECTIONS, addItem, deleteItem } from '../../services/firestoreService.js';
import { showSuccessAlert, showErrorAlert, showConfirmDialog, showOperationError } from '../../utils/alerts.js';
import { getTodayISO, parseAmount, filterItems } from '../../utils/helpers.js';
import ExpensesChart from '../../components/expensesChart/ExpensesChart.jsx';
import AddTransactionForm from '../../components/addTransactionForm/AddTransactionForm.jsx';
import ItemList from '../../components/itemList/ItemList.jsx';
import EditModal from '../../components/editModal/EditModal.jsx';
import FilterBar from '../../components/filterBar/FilterBar.jsx';
import styles from './GastosPage.module.css';

export default function GastosPage() {
  const { currentUser } = useAuth();
  const userId = currentUser?.uid;
  const { expenses } = useFinanceData();
  const [filters, setFilters] = useState({ searchTerm: '', startDate: '', endDate: '' });
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(getTodayISO);
  const [category, setCategory] = useState('Varios');
  const [editingItem, setEditingItem] = useState(null);

  const filteredExpenses = useMemo(() => filterItems(expenses, filters, 'date'), [expenses, filters]);

  const chartData = useMemo(() => {
    const categoryTotals = filteredExpenses.reduce((acc, { category, amount }) => {
      acc[category] = (acc[category] || 0) + amount;
      return acc;
    }, {});
    return Object.entries(categoryTotals).map(([name, value]) => ({ name, value }));
  }, [filteredExpenses]);

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    if (!userId) { showErrorAlert('Error', 'Refresca la página.'); return; }
    const parsedAmount = parseAmount(amount);
    if (!description.trim() || !parsedAmount) { showErrorAlert('Faltan datos', 'Ingresá una descripción y un monto mayor a cero.'); return; }
    try {
      await addItem(userId, COLLECTIONS.expenses, { description: description.trim(), amount: parsedAmount, date, category });
      showSuccessAlert('¡Gasto añadido!');
      setDescription(''); setAmount(''); setCategory('Varios');
    } catch (error) {
      showOperationError(error);
    }
  };

  const handleDelete = async (type, id) => {
    if (!userId) return;
    const result = await showConfirmDialog('¿Estás seguro?', 'Esta acción no se puede deshacer.');
    if (!result.isConfirmed) return;
    try {
      await deleteItem(userId, COLLECTIONS.expenses, id);
      showSuccessAlert('¡Eliminado!');
    } catch (error) {
      showOperationError(error);
    }
  };

  const formProps = {
    formData: { formType: 'expense', description, amount, date, category },
    handleFormChange: { setDescription, setAmount, setDate, setCategory },
    handleFormSubmit
  };

  return (
    <>
      <div>
        <h1 className={styles.title}>Gestión de Gastos</h1>
        <div className={styles.grid}>
          <div className={styles.column}>
            <AddTransactionForm {...formProps} />
            <ExpensesChart data={chartData} />
          </div>
          <div className={styles.column}>
            <FilterBar filters={filters} setFilters={setFilters} />
            <ItemList title="Historial de Gastos" items={filteredExpenses} type="expenses" onDelete={handleDelete} onEdit={setEditingItem} color="red" />
          </div>
        </div>
      </div>
      <EditModal
          isOpen={!!editingItem}
          onClose={() => setEditingItem(null)}
          item={editingItem}
          type="expenses"
          userId={userId}
      />
    </>
  );
}
