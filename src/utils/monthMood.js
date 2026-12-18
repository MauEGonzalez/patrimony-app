/**
 * Cómo viene el mes, para el mensaje de la tarjeta principal del inicio.
 * @returns {'empty'|'great'|'tight'|'over'}
 */
export const getMonthMood = ({ totalIncome, totalExpenses }) => {
  if (!totalIncome && !totalExpenses) return 'empty';
  if (totalIncome - totalExpenses < 0) return 'over';
  if (totalExpenses >= totalIncome * 0.8) return 'tight';
  return 'great';
};
