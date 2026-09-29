import React, { useMemo } from 'react';
import { useFinanceData } from '../../hooks/useFinanceData.js';
import { getToday, sumAmounts } from '../../utils/helpers.js';

import ActionPlan from '../../components/actionPlan/ActionPlan.jsx';
import Summary from '../../components/summary/Summary.jsx';
import ItemList from '../../components/itemList/ItemList.jsx';
import EvolutionChart from '../../components/evolutionChart/EvolutionChart.jsx';
import styles from './DashboardPage.module.css';

const MONTH_NAMES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Sep", "Oct", "Nov", "Dic"];
const MS_PER_DAY = 1000 * 60 * 60 * 24;

// Las fechas se guardan como "YYYY-MM-DD": comparar el texto ordena cronológicamente.
const byDateDesc = (a, b) => (b.date || '').localeCompare(a.date || '');
const byDueDateAsc = (a, b) => (a.dueDate || '').localeCompare(b.dueDate || '');

export default function DashboardPage() {
    const { incomes, expenses, debts, assets } = useFinanceData();

    // Resumen y totales del MES ACTUAL
    const monthlyTotals = useMemo(() => {
        const now = new Date();
        // Prefijo "YYYY-MM" del mes actual para filtrar sin crear un Date por movimiento
        const monthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
        const inCurrentMonth = (item) => (item.date || '').startsWith(monthPrefix);

        const totalIncome = sumAmounts(incomes.filter(inCurrentMonth));
        const totalExpenses = sumAmounts(expenses.filter(inCurrentMonth));
        const balance = totalIncome - totalExpenses;
        const netWorth = sumAmounts(assets) - sumAmounts(debts);
        return { totalIncome, totalExpenses, balance, netWorth };
    }, [incomes, expenses, debts, assets]);

    // Plan de acción: cuánto hay que juntar por día para cubrir las deudas,
    // descontando el excedente diario que ya genera el balance del mes.
    const actionPlan = useMemo(() => {
        if (debts.length === 0) return { debts: [], totalDailyTarget: 0 };

        const today = getToday();
        // Incluimos también las deudas vencidas: siguen pendientes y son las más urgentes.
        const calculatedDebts = [...debts].sort(byDueDateAsc).map(debt => {
          const dueDateObj = new Date(debt.dueDate + 'T00:00:00');
          // Math.round evita errores de ±1 día en los cambios de horario de verano
          const daysUntilDue = Math.round((dueDateObj - today) / MS_PER_DAY);
          // Si vence hoy o ya venció, el objetivo es pagarla completa hoy
          const dailyTarget = debt.amount / Math.max(1, daysUntilDue);
          return { ...debt, daysUntilDue, dailyTarget };
        });

        const rawTotalDailyTarget = calculatedDebts.reduce((sum, debt) => sum + debt.dailyTarget, 0);

        const now = new Date();
        const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
        const dailySurplus = monthlyTotals.balance / daysInMonth;

        // Math.max(0, ...) para que no muestre un objetivo negativo.
        const totalDailyTarget = Math.max(0, rawTotalDailyTarget - dailySurplus);

        return { debts: calculatedDebts, totalDailyTarget };
    }, [debts, monthlyTotals.balance]);

    const evolutionChartData = useMemo(() => {
        const monthlyData = {};
        const processTransactions = (transactions, type) => {
            transactions.forEach(t => {
                if (!t.date) return;
                const key = t.date.slice(0, 7); // "YYYY-MM"
                if (!monthlyData[key]) {
                    const [year, month] = key.split('-');
                    monthlyData[key] = { month: `${MONTH_NAMES[Number(month) - 1]} ${year}`, ingresos: 0, gastos: 0 };
                }
                monthlyData[key][type] += t.amount;
            });
        };
        processTransactions(incomes, 'ingresos');
        processTransactions(expenses, 'gastos');
        // Ordenamos por la clave "YYYY-MM" (cronológico) y mostramos los últimos 6 meses con datos.
        return Object.keys(monthlyData).sort().slice(-6).map(key => monthlyData[key]);
    }, [incomes, expenses]);

    const recentIncomes = useMemo(() => [...incomes].sort(byDateDesc).slice(0, 5), [incomes]);
    const recentExpenses = useMemo(() => [...expenses].sort(byDateDesc).slice(0, 5), [expenses]);
    const upcomingDebts = useMemo(() => [...debts].sort(byDueDateAsc).slice(0, 5), [debts]);

    return (
        <div className={styles.mainGrid}>
          <div className={styles.column}>
            <ActionPlan plan={actionPlan} />
            <Summary totals={monthlyTotals} />
          </div>
          <div className={styles.column}>
            <ItemList title="Ingresos Recientes" items={recentIncomes} type="incomes" color="green" path="/ingresos" />
            <ItemList title="Gastos Recientes" items={recentExpenses} type="expenses" color="red" path="/gastos" />
            <ItemList title="Deudas Próximas" items={upcomingDebts} type="debts" color="yellow" isDebt={true} path="/deudas" />
          </div>
          <div className={styles.chartSection}>
            <EvolutionChart data={evolutionChartData} />
          </div>
        </div>
    );
}
