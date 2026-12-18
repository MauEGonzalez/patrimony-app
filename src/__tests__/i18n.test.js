import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import es from '../i18n/locales/es.json';
import en from '../i18n/locales/en.json';
import { ASSET_CATEGORIES, DEBT_PAYMENT_CATEGORY, EXPENSE_CATEGORIES, FREQUENCIES } from '../constants/categories.js';
import { SUPPORTED_LANGUAGES } from '../constants/countries.js';
import { CHART_RANGES } from '../constants/chartRanges.js';

const flatten = (obj, prefix = '') => Object.entries(obj).flatMap(([k, v]) =>
  (typeof v === 'object' ? flatten(v, `${prefix}${k}.`) : [`${prefix}${k}`]));

const esKeys = new Set(flatten(es));
const enKeys = new Set(flatten(en));
// Claves plurales: t('x', { count }) busca x_one / x_other
const exists = (keys, key) => keys.has(key) || (keys.has(`${key}_one`) && keys.has(`${key}_other`));

const srcDir = join(import.meta.dirname, '..');
const sourceFiles = (dir) => readdirSync(dir).flatMap((name) => {
  const path = join(dir, name);
  if (statSync(path).isDirectory()) return name === '__tests__' ? [] : sourceFiles(path);
  return /\.(jsx?|tsx?)$/.test(name) ? [path] : [];
});

// Busca t('clave'), t("clave"), i18n.t('clave') y claves de traducción en strings como successKey: 'x.y'
const usedKeys = new Set();
for (const file of sourceFiles(srcDir)) {
  const code = readFileSync(file, 'utf8');
  for (const m of code.matchAll(/\bt\(\s*['"]([a-zA-Z]+\.[a-zA-Z0-9_.]+)['"]/g)) usedKeys.add(m[1]);
  for (const m of code.matchAll(/(?:successKey|labelKey|error):\s*['"]([a-zA-Z]+\.[a-zA-Z0-9_.]+)['"]/g)) usedKeys.add(m[1]);
  for (const m of code.matchAll(/\bt\(\s*\w+\s*\?\s*['"]([\w.]+)['"]\s*:\s*['"]([\w.]+)['"]/g)) { usedKeys.add(m[1]); usedKeys.add(m[2]); }
}

describe('traducciones', () => {
  it('español e inglés tienen exactamente las mismas claves', () => {
    expect([...esKeys].filter(k => !enKeys.has(k))).toEqual([]);
    expect([...enKeys].filter(k => !esKeys.has(k))).toEqual([]);
  });

  it('no hay textos vacíos', () => {
    const empty = (obj) => flatten(obj).filter(k => !k.split('.').reduce((o, p) => o[p], obj).trim());
    expect(empty(es)).toEqual([]);
    expect(empty(en)).toEqual([]);
  });

  it('se encontraron usos de t() en el código', () => {
    expect(usedKeys.size).toBeGreaterThan(150);
  });

  it('toda clave usada en el código existe en ambos idiomas', () => {
    const missing = [...usedKeys].filter(k => !exists(esKeys, k) || !exists(enKeys, k));
    expect(missing).toEqual([]);
  });

  it('las claves dinámicas (categorías, frecuencias, idiomas, rangos) existen', () => {
    const dynamic = [
      ...[...EXPENSE_CATEGORIES, ...ASSET_CATEGORIES, DEBT_PAYMENT_CATEGORY].map(c => `categories.${c}`),
      ...FREQUENCIES.map(f => `frequencies.${f}`),
      ...SUPPORTED_LANGUAGES.map(l => `languages.${l}`),
      ...['oficial', 'bolsa', 'blue', 'market'].map(v => `rateVariants.${v}`),
      ...CHART_RANGES.map(r => r.labelKey),
      ...['monthly', 'yearly'].map(p => `premium.${p}`),
    ];
    expect(dynamic.filter(k => !esKeys.has(k) || !enKeys.has(k))).toEqual([]);
  });

  it('no quedan textos en español escritos a mano en los componentes', () => {
    // Heurística: texto JSX entre > y < con letras acentuadas o palabras típicas
    const offenders = [];
    for (const file of sourceFiles(srcDir).filter(f => f.endsWith('.jsx'))) {
      const code = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
      for (const m of code.matchAll(/>\s*([^<>{}\n]*[a-záéíóúñ]{3,}[^<>{}\n]*)\s*</gi)) {
        if (!/^[\s→★✓…|·-]*$/.test(m[1])) offenders.push(`${file.replace(srcDir, '')}: ${m[1].trim()}`);
      }
    }
    expect(offenders).toEqual([]);
  });
});
