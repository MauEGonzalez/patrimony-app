import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { usePremium } from '../../hooks/usePremium.js';
import { useProfile } from '../../hooks/useProfile.js';
import { getTodayISO } from '../../utils/helpers.js';
import { showInfoAlert, showOperationError } from '../../utils/alerts.js';
import styles from './ExportMenu.module.css';

/**
 * (Premium) Botón "Exportar" con opciones Excel y PDF.
 * @param {'incomes'|'expenses'|'debts'|'assets'} type
 * @param {object[]} items lo que se ve en la lista (respeta los filtros)
 * @param {string} title título del archivo / hoja
 */
export default function ExportMenu({ type, items, title }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { isPremium } = usePremium();
  const { currency, formatDate, formatMoney } = useProfile();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return undefined;
    const close = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, [open]);

  const columns = [
    { key: 'description', header: t('export.colDescription'), value: (i) => i.description },
    ...(type === 'expenses' || type === 'assets'
      ? [{ key: 'category', header: t('export.colCategory'), value: (i) => t(`categories.${i.category}`, { defaultValue: i.category ?? '' }) }]
      : []),
    ...(type === 'incomes' || type === 'expenses' ? [{ key: 'date', header: t('export.colDate'), value: (i) => formatDate(i.date) }] : []),
    ...(type === 'debts' ? [{ key: 'dueDate', header: t('export.colDueDate'), value: (i) => formatDate(i.dueDate) }] : []),
    { key: 'amount', header: t('export.colAmount', { currency }), value: (i) => i.amount, type: 'number' },
    {
      key: 'original',
      header: t('export.colOriginal'),
      value: (i) => (i.originalCurrency ? formatMoney(i.originalAmount, i.originalCurrency) : ''),
    },
  ];

  const handleClick = () => {
    if (!isPremium) { navigate('/premium'); return; }
    setOpen(o => !o);
  };

  const run = async (format) => {
    setOpen(false);
    if (items.length === 0) { showInfoAlert(t('export.button'), t('export.nothing')); return; }
    setBusy(true);
    try {
      const fileName = `Patrimony - ${title} - ${getTodayISO()}`;
      const exporter = await import('../../services/exporter.js');
      if (format === 'excel') {
        await exporter.exportToExcel({ fileName, title, columns, items });
      } else {
        await exporter.exportToPdf({
          fileName,
          title,
          subtitle: t('export.generatedOn', { date: formatDate(getTodayISO()) }),
          columns,
          items,
          formatNumber: (n) => formatMoney(n),
          totalLabel: t('export.total'),
        });
      }
    } catch (error) {
      showOperationError(error);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className={styles.wrapper} ref={ref}>
      <button type="button" className={styles.button} onClick={handleClick} disabled={busy} aria-haspopup="menu" aria-expanded={open}>
        {busy ? '…' : t('export.button')}
        {!isPremium && <span className={styles.badge}>{t('premium.badge')}</span>}
      </button>
      {open && (
        <div className={styles.menu} role="menu">
          <button type="button" role="menuitem" className={styles.item} onClick={() => run('excel')}>{t('export.excel')}</button>
          <button type="button" role="menuitem" className={styles.item} onClick={() => run('pdf')}>{t('export.pdf')}</button>
        </div>
      )}
    </div>
  );
}
