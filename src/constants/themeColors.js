// Colores para lo que se dibuja desde JavaScript (gráficos de Recharts), que no puede
// usar variables CSS. Deben coincidir con los tokens de src/index.css.
export const THEME_COLORS = {
  light: {
    grid: '#DCE7DF', axis: '#5B6E63', tooltipBg: '#FFFFFF', tooltipBorder: '#DCE7DF', text: '#17241D',
    income: '#12B76A', expense: '#E5574A', cursor: 'rgba(18, 183, 106, 0.08)',
  },
  dark: {
    grid: '#26332C', axis: '#9FB2A6', tooltipBg: '#16201B', tooltipBorder: '#36463D', text: '#E8F1EB',
    income: '#4ADE80', expense: '#F87171', cursor: 'rgba(74, 222, 128, 0.1)',
  },
};

// Un color fijo por categoría: el mismo en el gráfico y en los íconos de la lista.
export const CATEGORY_COLORS = {
  food: '#FF8A5B', services: '#60A5FA', transport: '#A78BFA', housing: '#12B76A', health: '#F472B6',
  leisure: '#FBBF24', education: '#38BDF8', clothing: '#FB7185', misc: '#94A3B8', debtPayment: '#EF4444',
  vehicle: '#60A5FA', property: '#12B76A', tools: '#FBBF24', investments: '#A78BFA', other: '#94A3B8',
};

export const THEMES = ['system', 'light', 'dark'];
export const THEME_STORAGE_KEY = 'moneyito:theme';
