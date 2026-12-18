import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useFinanceData } from '../../hooks/useFinanceData.js';
import { usePremium } from '../../hooks/usePremium.js';
import { currentMonthKey, getToday, sumAmounts } from '../../utils/helpers.js';
import { buildMonthlySeries } from '../../utils/charts.js';
import { computeBudgetStatus } from '../../utils/budgets.js';

import ActionPlan from '../../components/actionPlan/ActionPlan.jsx';
import MonthOverview from '../../components/monthOverview/MonthOverview.jsx';
import ItemList from '../../components/itemList/ItemList.jsx';
import EvolutionChart from '../../components/evolutionChart/EvolutionChart.jsx';
import { CHART_RANGES } from '../../constants/chartRanges.js';
import BudgetAlerts from '../../components/budgetAlerts/BudgetAlerts.jsx';
import styles from './DashboardPage.module.css';

const MS_PER_DAY = 1000 * 60 * 60 * 24;

// Las fechas se guardan como "YYYY-MM-DD": comparar el texto ordena cronológicamente.
const byDateDesc = (a, b) => (b.date || '').localeCompare(a.date || '');
const byDueDateAsc = (a, b) => (a.dueDate || '').localeCompare(b.dueDate || '');

export default function DashboardPage() {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const { isPremium } = usePremium();
    const { incomes, expenses, debts, assets, budgets, loaded } = useFinanceData();
    const [chartRange, setChartRange] = useState('6');

    // Resumen y totales del MES ACTUAL
    const monthlyTotals = useMemo(() => {
        const monthKey = currentMonthKey();
        const inCurrentMonth = (item) => (item.date || '').startsWith(monthKey);
        const totalIncome = sumAmounts(incomes.filter(inCurrentMonth));
        const totalExpenses = sumAmounts(expenses.filter(inCurrentMonth));
        return {
            totalIncome,
            totalExpenses,
            balance: totalIncome - totalExpenses,
            netWorth: sumAmounts(assets) - sumAmounts(debts),
        };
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
        return { debts: calculatedDebts, totalDailyTarget: Math.max(0, rawTotalDailyTarget - dailySurplus) };
    }, [debts, monthlyTotals.balance]);

    // Sin Premium el gráfico siempre muestra 6 meses
    const effectiveRange = isPremium ? chartRange : '6';
    const evolutionChartData = useMemo(() => {
        const { months } = CHART_RANGES.find(r => r.id === effectiveRange);
        return buildMonthlySeries(incomes, expenses, months);
    }, [incomes, expenses, effectiveRange]);

    const handleRangeChange = (id) => {
        const range = CHART_RANGES.find(r => r.id === id);
        if (range.premium && !isPremium) { navigate('/premium'); return; }
        setChartRange(id);
    };

    const budgetStatuses = useMemo(
        () => (isPremium ? computeBudgetStatus(budgets, expenses, currentMonthKey()) : []),
        [isPremium, budgets, expenses]
    );

    // Ingresos y gastos juntos, los más nuevos primero
    const recentMovements = useMemo(() => [
        ...incomes.map(item => ({ ...item, kind: 'incomes' })),
        ...expenses.map(item => ({ ...item, kind: 'expenses' })),
    ].sort(byDateDesc).slice(0, 6), [incomes, expenses]);
    const upcomingDebts = useMemo(() => [...debts].sort(byDueDateAsc).slice(0, 5), [debts]);

    return (
        <div className={styles.mainGrid}>
          <div className={styles.column}>
            <MonthOverview totals={monthlyTotals} loading={!loaded.incomes || !loaded.expenses} />
            <BudgetAlerts statuses={budgetStatuses} />
            <ActionPlan plan={actionPlan} loading={!loaded.debts} />
          </div>
          <div className={styles.column}>
            <ItemList
              title={t('dashboard.recentMovements')}
              items={recentMovements}
              type="movements"
              loading={!loaded.incomes || !loaded.expenses}
              actions={(
                <div className={styles.quickLinks}>
                  <Link to="/ingresos" className={styles.quickLink}>{t('nav.incomes')}</Link>
                  <Link to="/gastos" className={styles.quickLink}>{t('nav.expenses')}</Link>
                </div>
              )}
            />
            <ItemList title={t('dashboard.upcomingDebts')} items={upcomingDebts} type="debts" isDebt path="/deudas" loading={!loaded.debts} />
          </div>
          <div className={styles.chartSection}>
            <EvolutionChart data={evolutionChartData} range={effectiveRange} onRangeChange={handleRangeChange} />
          </div>
        </div>
    );
}
