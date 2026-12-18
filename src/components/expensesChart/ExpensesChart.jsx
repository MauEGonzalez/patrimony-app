import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';
import { useTranslation } from 'react-i18next';
import { useProfile } from '../../hooks/useProfile.js';
import { useTheme } from '../../hooks/useTheme.js';
import { CATEGORY_COLORS } from '../../constants/themeColors.js';
import styles from './ExpensesChart.module.css';


export default function ExpensesChart({ data }) {
  const { t } = useTranslation();
  const { formatMoney } = useProfile();
  const { colors } = useTheme();
  if (!data || data.length === 0) {
    return (
      <div className={styles.chartContainer}>
        <h2 className={styles.title}>{t('expenses.byCategory')}</h2>
        <div className={styles.noDataText}>
          <p>{t('expenses.noChartData')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.chartContainer}>
      <h2 className={styles.title}>{t('expenses.byCategory')}</h2>
      <ResponsiveContainer width="100%" height="85%">
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            outerRadius="80%"
            dataKey="value"
            nameKey="name"
          >
            {data.map((entry, index) => (
              <Cell key={entry.key ?? index} fill={CATEGORY_COLORS[entry.key] ?? colors.axis} stroke={colors.tooltipBg} strokeWidth={2} />
            ))}
          </Pie>
          <Tooltip 
            formatter={(value) => formatMoney(value)}
            cursor={{ fill: colors.cursor }}
            contentStyle={{ backgroundColor: colors.tooltipBg, border: `1px solid ${colors.tooltipBorder}`, borderRadius: '14px' }}
            itemStyle={{ color: colors.text }}
          />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}