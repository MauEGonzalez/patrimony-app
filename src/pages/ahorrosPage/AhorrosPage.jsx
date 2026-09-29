import React, { useState, useEffect } from 'react';
import { db } from '../../firebaseConfig.js';
import { useAuth } from '../../context/AuthContext.jsx';
import { collection, onSnapshot, addDoc, deleteDoc, doc, updateDoc, increment } from "firebase/firestore";
import { showSuccessAlert, showErrorAlert, showConfirmDialog, showOperationError } from '../../utils/alerts.js';
import { parseAmount } from '../../utils/helpers.js';
import styles from './AhorrosPage.module.css';
import SavingsGoalCard from '../../components/savingsGoalCard/SavingsGoalCard.jsx';
import AddGoalForm from '../../components/addGoalForm/AddGoalForm.jsx';

export default function AhorrosPage() {
  const [goals, setGoals] = useState([]);
  const { currentUser } = useAuth();
  const userId = currentUser?.uid;

  useEffect(() => {
    if (!userId) return;
    const q = collection(db, `users/${userId}/savingsGoals`);
    const unsubscribe = onSnapshot(q, (snap) => {
      setGoals(snap.docs.map(d => ({ id: d.id, ...d.data() })));
    });
    return () => unsubscribe();
  }, [userId]);

  const handleAddGoal = async (goalName, targetAmount) => {
    const parsedTarget = parseAmount(targetAmount);
    if (!goalName.trim() || !parsedTarget) {
      showErrorAlert('Faltan datos', 'Ingresá un nombre y un monto objetivo mayor a cero.');
      return;
    }
    const newGoal = {
      name: goalName.trim(),
      targetAmount: parsedTarget,
      currentAmount: 0,
      createdAt: new Date(),
    };
    try {
      await addDoc(collection(db, `users/${userId}/savingsGoals`), newGoal);
      showSuccessAlert('¡Objetivo creado!');
    } catch (error) {
      showOperationError(error);
    }
  };

  const handleDeleteGoal = async (goalId) => {
    const result = await showConfirmDialog('¿Eliminar objetivo?', 'Perderás todo el progreso de ahorro para esta meta.');
    if (result.isConfirmed) {
      try {
        await deleteDoc(doc(db, `users/${userId}/savingsGoals`, goalId));
        showSuccessAlert('Objetivo eliminado.');
      } catch (error) {
        showOperationError(error);
      }
    }
  };

  const handleAddContribution = async (goalId, amount) => {
    const parsedAmount = parseAmount(amount);
    if (!parsedAmount) {
      showErrorAlert('Monto inválido', 'Ingresá un monto mayor a cero para añadir.');
      return;
    }
    try {
      const goalRef = doc(db, `users/${userId}/savingsGoals`, goalId);
      await updateDoc(goalRef, {
        currentAmount: increment(parsedAmount)
      });
      showSuccessAlert('¡Ahorro añadido!');
    } catch (error) {
      showOperationError(error);
    }
  };

  // --- NUEVA FUNCIÓN PARA RETIRAR AHORROS ---
  const handleWithdrawContribution = async (goalId, amount) => {
    const withdrawalAmount = parseAmount(amount);
    if (!withdrawalAmount) {
      showErrorAlert('Monto inválido', 'Ingresá un monto mayor a cero para retirar.');
      return;
    }

    const goal = goals.find(g => g.id === goalId);
    
    // Verificamos que no se retire más de lo que hay
    if (withdrawalAmount > goal.currentAmount) {
      showErrorAlert('Monto inválido', 'No puedes retirar más de lo que tienes ahorrado.');
      return;
    }

    try {
      const goalRef = doc(db, `users/${userId}/savingsGoals`, goalId);
      await updateDoc(goalRef, {
        currentAmount: increment(-withdrawalAmount) // Usamos un número negativo para restar
      });
      showSuccessAlert('¡Ahorro retirado!');
    } catch (error) {
      showOperationError(error);
    }
  };

  return (
    <div>
      <h1 className={styles.title}>Objetivos de Ahorro</h1>
      <div className={styles.grid}>
        <div>
          <AddGoalForm onAddGoal={handleAddGoal} />
        </div>
        <div className={styles.goalsContainer}>
          {goals.map(goal => (
            <SavingsGoalCard 
              key={goal.id} 
              goal={goal} 
              onDelete={handleDeleteGoal}
              onAddContribution={handleAddContribution}
              onWithdrawContribution={handleWithdrawContribution} // --- Pasamos la nueva función ---
            />
          ))}
        </div>
      </div>
    </div>
  );
}