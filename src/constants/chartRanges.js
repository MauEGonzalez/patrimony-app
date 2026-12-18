// Rangos del gráfico de evolución. Más de 6 meses es Premium.
export const CHART_RANGES = [
  { id: '6', months: 6, labelKey: 'dashboard.range6', premium: false },
  { id: '12', months: 12, labelKey: 'dashboard.range12', premium: true },
  { id: 'all', months: null, labelKey: 'dashboard.rangeAll', premium: true },
];
