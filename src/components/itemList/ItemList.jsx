import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { TrashIcon, EditIcon, CheckCircleIcon } from '../icons/Icons.jsx';
import { getToday, relativeDay } from '../../utils/helpers.js';
import { useProfile } from '../../hooks/useProfile.js';
import { CATEGORY_COLORS } from '../../constants/themeColors.js';
import AppIcon from '../appIcon/AppIcon.jsx';
import styles from './ItemList.module.css';

const MS_PER_DAY = 1000 * 60 * 60 * 24;

const SIGN = { incomes: '+ ', expenses: '− ' };
const AMOUNT_COLOR = { incomes: 'green', expenses: 'red' };

/** Ícono y color de la burbuja de cada fila. */
const getVisual = (type, item) => {
    if (type === 'incomes') return { icon: 'income', color: 'var(--income)' };
    if (type === 'debts') return { icon: 'debts', color: 'var(--gold)' };
    const category = item.category || 'misc';
    return { icon: category, color: CATEGORY_COLORS[category] ?? CATEGORY_COLORS.misc };
};

/**
 * Lista de movimientos/deudas/activos.
 * @param {(item) => void} [onEdit]
 * @param {(id: string) => void} [onDelete]
 * @param {(item) => void} [onPay] solo deudas
 * @param {React.ReactNode} [actions] botones extra al lado del título (ej. Exportar)
 * @param {boolean} [loading] mientras llegan los datos, no mostrar "no hay nada"
 * Cada item puede traer `kind` ('incomes' | 'expenses') para mezclar tipos en una misma lista.
 */
export default function ItemList({ title, items, type, onDelete, onEdit, onPay, color, isDebt = false, isAsset = false, path, actions, loading = false }) {
    const { t } = useTranslation();
    const { formatMoney, formatDate, formatNumber } = useProfile();

    // Las fechas son texto "YYYY-MM-DD", así que localeCompare las ordena cronológicamente.
    const sortedItems = useMemo(() => [...items].sort((a, b) => {
        if (isDebt) return (a.dueDate || '').localeCompare(b.dueDate || '');
        if (isAsset) return b.amount - a.amount;
        return (b.date || '').localeCompare(a.date || '');
    }), [items, isDebt, isAsset]);

    const today = getToday();
    const hasActions = Boolean(onEdit || onDelete || onPay);

    const getDebtStatusClass = (dueDateString) => {
        if (!isDebt || !dueDateString) return '';
        const daysUntilDue = Math.round((new Date(dueDateString + 'T00:00:00') - today) / MS_PER_DAY);
        if (daysUntilDue < 0) return styles.overdue;
        if (daysUntilDue <= 7) return styles.dueSoon;
        return '';
    };

    const heading = <h2 className={styles.title}>{title}{path && <span className={styles.arrow} aria-hidden="true"> →</span>}</h2>;

    return (
        <div className={styles.card}>
            <div className={styles.header}>
                {path ? <Link to={path} className={styles.titleLink}>{heading}</Link> : heading}
                {actions}
            </div>
            {loading && sortedItems.length === 0 ? (
                <p className={styles.emptyText} role="status">{t('app.pageLoading')}</p>
            ) : sortedItems.length > 0 ? (
                <ul className={styles.list}>
                    {sortedItems.map(item => (
                        <li key={`${item.kind ?? ""}${item.id}`} className={`${styles.listItem} ${hasActions ? styles.withActions : ''} ${getDebtStatusClass(item.dueDate)}`}>
                            {(() => {
                                const { icon, color: tint } = getVisual(item.kind ?? type, item);
                                return (
                                    <span className={styles.bubble} style={{ '--tint': tint }} aria-hidden="true">
                                        <AppIcon name={icon} size={20} />
                                    </span>
                                );
                            })()}
                            <div className={styles.info}>
                                <p className={styles.description}>{item.description}</p>
                                <p className={styles.date}>
                                    {isDebt && t('list.due', { date: formatDate(item.dueDate) })}
                                    {!isDebt && !isAsset && (relativeDay(item.date) ? t(`list.${relativeDay(item.date)}`) : formatDate(item.date))}
                                    {item.kind === 'incomes' && <> · {t('dashboard.incomeLabel')}</>}
                                    {((item.kind ?? type) === 'expenses' || isAsset) && item.category && (
                                        <>
                                            {!isAsset && ' · '}
                                            <span className={styles.category}>{t(`categories.${item.category}`, { defaultValue: item.category })}</span>
                                        </>
                                    )}
                                </p>
                            </div>
                            <div className={styles.amountWrapper}>
                                <div className={styles.amountBlock}>
                                    <span className={`${styles.amount} ${styles[AMOUNT_COLOR[item.kind] ?? color] ?? ''}`}>
                                        {SIGN[item.kind ?? type] ?? ''}{formatMoney(item.amount)}
                                    </span>
                                    {item.originalCurrency && (
                                        <span className={styles.original}>
                                            {t('list.originalAmount', {
                                                amount: formatMoney(item.originalAmount, item.originalCurrency),
                                                rate: formatNumber(item.exchangeRate),
                                            })}
                                        </span>
                                    )}
                                </div>
                                {isDebt && onPay && (
                                    <button type="button" onClick={() => onPay(item)} className={`${styles.actionButton} ${styles.payButton}`} title={t('list.pay')} aria-label={t('list.pay')}>
                                        <CheckCircleIcon />
                                    </button>
                                )}
                                {onEdit && (
                                    <button type="button" onClick={() => onEdit(item)} className={`${styles.actionButton} ${styles.editButton}`} title={t('common.edit')} aria-label={t('common.edit')}>
                                        <EditIcon />
                                    </button>
                                )}
                                {onDelete && (
                                    <button type="button" onClick={() => onDelete(item.id)} className={`${styles.actionButton} ${styles.deleteButton}`} title={t('common.delete')} aria-label={t('common.delete')}>
                                        <TrashIcon />
                                    </button>
                                )}
                            </div>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className={styles.emptyText}>{t('list.empty')}</p>
            )}
        </div>
    );
}
