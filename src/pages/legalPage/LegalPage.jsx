import React, { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { CONTACT_EMAIL, DELETION, LEGAL_UPDATED, PRIVACY, TERMS } from '../../legal/legalContent.js';
import Logo from '../../components/logo/Logo.jsx';
import styles from './LegalPage.module.css';

/** Reemplaza {email} por un enlace para escribir. */
const EmailLink = () => <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>;

const withEmail = (text) => {
  const [first, ...rest] = text.split('{email}');
  const pieces = [first];
  rest.forEach((part, i) => {
    pieces.push(<EmailLink key={i} />);
    pieces.push(part);
  });
  return pieces;
};

/** Política de privacidad o términos y condiciones. Páginas públicas: no hace falta iniciar sesión. */
export default function LegalPage({ kind }) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const lang = i18n.resolvedLanguage === 'en' ? 'en' : 'es';
  const sections = { terms: TERMS, privacy: PRIVACY, deletion: DELETION }[kind][lang];
  const title = t(`legal.${kind}Title`);
  const updated = new Intl.DateTimeFormat(lang, { dateStyle: 'long' }).format(new Date(`${LEGAL_UPDATED}T00:00:00`));

  useEffect(() => {
    document.title = `${title} · Moneyito`;
    return () => { document.title = 'Moneyito'; };
  }, [title]);

  // Si se llegó desde la app, "Volver" regresa; si se abrió el enlace directo, va al inicio.
  const goBack = () => (window.history.length > 1 ? navigate(-1) : navigate('/'));

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <Link to="/" className={styles.brand}>
          <Logo size={36} />
          <span>{t('app.name')}</span>
        </Link>
        <div className={styles.langs}>
          {['es', 'en'].map(code => (
            <button
              key={code}
              type="button"
              className={`${styles.lang} ${lang === code ? styles.langActive : ''}`}
              onClick={() => i18n.changeLanguage(code)}
              aria-pressed={lang === code}
            >
              {code.toUpperCase()}
            </button>
          ))}
        </div>
      </header>

      <article className={styles.card}>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.updated}>{t('legal.updated', { date: updated })}</p>
        {sections.map(section => (
          <section key={section.heading} className={styles.section}>
            <h2>{section.heading}</h2>
            {/* En el borrado, los pasos van numerados y antes del texto */}
            {kind === 'deletion' && section.list && (
              <ol>{section.list.map(item => <li key={item}>{withEmail(item)}</li>)}</ol>
            )}
            {section.paragraphs?.map(p => <p key={p}>{withEmail(p)}</p>)}
            {kind !== 'deletion' && section.list && (
              <ul>{section.list.map(item => <li key={item}>{withEmail(item)}</li>)}</ul>
            )}
          </section>
        ))}
      </article>

      <nav className={styles.footer}>
        <button type="button" className={styles.back} onClick={goBack}>← {t('legal.back')}</button>
        <Link to={kind === 'privacy' ? '/terminos' : '/privacidad'}>
          {t(kind === 'privacy' ? 'legal.termsTitle' : 'legal.privacyTitle')}
        </Link>
      </nav>
    </div>
  );
}
