import React from 'react';
import { useTranslation } from 'react-i18next';
import styles from './FilterBar.module.css';

export default function FilterBar({ filters, setFilters, showDates = true }) {
  const { t } = useTranslation();
  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFilters(prevFilters => ({
      ...prevFilters,
      [name]: value,
    }));
  };

  const clearFilters = () => {
    setFilters({
      searchTerm: '',
      startDate: '',
      endDate: '',
    });
  };

  return (
    <div className={styles.bar}>
      <div className={styles.inputGroup}>
        <label htmlFor="searchTerm" className={styles.label}>{t('filters.search')}</label>
        <input
          type="text"
          id="searchTerm"
          name="searchTerm"
          className={styles.input}
          value={filters.searchTerm}
          onChange={handleInputChange}
          placeholder={t('filters.searchPlaceholder')}
        />
      </div>
      {showDates && (
        <>
      <div className={styles.inputGroup}>
        <label htmlFor="startDate" className={styles.label}>{t('filters.from')}</label>
        <input
          type="date"
          id="startDate"
          name="startDate"
          className={styles.dateInput}
          value={filters.startDate}
          onChange={handleInputChange}
        />
      </div>
      <div className={styles.inputGroup}>
        <label htmlFor="endDate" className={styles.label}>{t('filters.to')}</label>
        <input
          type="date"
          id="endDate"
          name="endDate"
          className={styles.dateInput}
          value={filters.endDate}
          onChange={handleInputChange}
        />
      </div>
        </>
      )}
      <button type="button" onClick={clearFilters} className={styles.button}>{t('common.clear')}</button>
    </div>
  );
}