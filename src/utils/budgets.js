// Presupuestos mensuales por categoría (función Premium).

export const BUDGET_WARNING_PERCENT = 80;

/**
 * Cuánto se gastó este mes en cada categoría con presupuesto.
 * @param {{id: string, category: string, amount: number}[]} budgets
 * @param {{category: string, amount: number, date: string}[]} expenses
 * @param {string} monthKey "YYYY-MM"
 * @returns {{ id, category, limit, spent, remaining, percent, status: 'ok'|'warning'|'over' }[]}
 */
export const computeBudgetStatus = (budgets, expenses, monthKey) => {
  const spentByCategory = {};
  expenses.forEach(({ category, amount, date }) => {
    if ((date || '').startsWith(monthKey)) {
      spentByCategory[category] = (spentByCategory[category] || 0) + (amount || 0);
    }
  });

  return budgets
    .map(({ id, category, amount: limit }) => {
      const spent = spentByCategory[category] || 0;
      const percent = limit > 0 ? Math.round((spent / limit) * 100) : 0;
      const status = percent > 100 ? 'over' : percent >= BUDGET_WARNING_PERCENT ? 'warning' : 'ok';
      return { id, category, limit, spent, remaining: limit - spent, percent, status };
    })
    .sort((a, b) => b.percent - a.percent);
};
