import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { useTranslation } from 'react-i18next';
import { useProfile } from '../../hooks/useProfile.js';
import { usePremium } from '../../hooks/usePremium.js';
import { useTheme } from '../../hooks/useTheme.js';
import { formatCompact } from '../../utils/helpers.js';
import { CHART_RANGES } from '../../constants/chartRanges.js';
import styles from './EvolutionChart.module.css';


/**
 * @param {{ key: string, income: number, expenses: number }[]} data
 * @param {string} range id del rango elegido
 * @param {(id: string) => void} onRangeChange
 */
export default function EvolutionChart({ data, range, onRangeChange }) {
  const { t } = useTranslation();
  const { formatMoney, locale } = useProfile();
  const { isPremium } = usePremium();
  const { colors } = useTheme();

  const monthFormatter = useMemo(
    () => new Intl.DateTimeFormat(locale, { month: 'short', year: '2-digit' }),
    [locale]
  );
  const chartData = useMemo(() => data.map(d => {
    const [y, m] = d.key.split('-').map(Number);
    return { ...d, label: monthFormatter.format(new Date(y, m - 1, 1)) };
  }), [data, monthFormatter]);

  return (
    <div className={styles.chartWrapper}>
      <div className={styles.header}>
        <h2 className={styles.title}>{t('dashboard.evolutionTitle')}</h2>
        <select
          className={styles.rangeSelect}
          value={range}
          onChange={(e) => onRangeChange(e.target.value)}
          aria-label={t('dashboard.evolutionTitle')}
        >
          {CHART_RANGES.map(r => (
            <option key={r.id} value={r.id}>
              {t(r.labelKey)}{r.premium && !isPremium ? ` 🔒 ${t('premium.badge')}` : ''}
            </option>
          ))}
        </select>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData} margin={{ top: 5, right: 10, left: 0, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" stroke={colors.grid} vertical={false} />
          <XAxis dataKey="label" stroke={colors.axis} tickLine={false} />
          <YAxis stroke={colors.axis} tickLine={false} axisLine={false} width={56} tickFormatter={(value) => formatCompact(value, locale)} />
          <Tooltip
            formatter={(value) => formatMoney(value)}
            cursor={{ fill: colors.cursor }}
            contentStyle={{ backgroundColor: colors.tooltipBg, border: `1px solid ${colors.tooltipBorder}`, borderRadius: '14px', color: colors.text }}
          />
          <Legend />
          <Bar dataKey="income" fill={colors.income} radius={[6, 6, 0, 0]} name={t('dashboard.legendIncome')} />
          <Bar dataKey="expenses" fill={colors.expense} radius={[6, 6, 0, 0]} name={t('dashboard.legendExpenses')} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
