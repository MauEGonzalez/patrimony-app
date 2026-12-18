// (Premium) Exportación a Excel y PDF. Las librerías se cargan recién al exportar
// para no sumar peso a la carga inicial de la app.

/**
 * @typedef {{ header: string, value: (item: object) => (string|number), type?: 'number'|'string' }} Column
 */

import { isNativeApp } from '../platform/native.js';

const safeName = (name) => name.replace(/[^\p{L}\p{N}_-]+/gu, '_');

const blobToBase64 = (blob) => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result).split(',')[1]);
  reader.onerror = reject;
  reader.readAsDataURL(blob);
});

/**
 * En la web, el navegador descarga el archivo. En la app móvil no existe "Descargas":
 * se guarda en la caché de la app y se abre el menú de compartir del teléfono
 * (guardar en Drive, mandar por WhatsApp, abrir con Excel, etc.).
 */
const deliverFile = async (blob, fileName, title) => {
  if (!isNativeApp()) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
    return;
  }
  const [{ Filesystem, Directory }, { Share }] = await Promise.all([
    import('@capacitor/filesystem'),
    import('@capacitor/share'),
  ]);
  const { uri } = await Filesystem.writeFile({
    path: fileName,
    data: await blobToBase64(blob),
    directory: Directory.Cache,
  });
  await Share.share({ title, files: [uri] });
};

/**
 * @param {object} options
 * @param {string} options.fileName nombre sin extensión
 * @param {string} options.title título (hoja / encabezado del PDF)
 * @param {Column[]} options.columns
 * @param {object[]} options.items
 */
export const exportToExcel = async ({ fileName, title, columns, items }) => {
  const { default: writeXlsxFile } = await import('write-excel-file/browser');
  const header = columns.map(col => ({ value: col.header, fontWeight: 'bold' }));
  const rows = items.map(item => columns.map(col => {
    const value = col.value(item);
    return col.type === 'number'
      ? { type: Number, value: Number(value) || 0, format: '#,##0.00' }
      : { type: String, value: value == null ? '' : String(value) };
  }));
  // write-excel-file v4 devuelve un objeto con toFile()/toBlob() en vez de recibir fileName.
  const blob = await writeXlsxFile([header, ...rows], {
    sheet: title.slice(0, 31), // Excel no acepta nombres de hoja de más de 31 caracteres
    columns: columns.map(col => ({ width: col.type === 'number' ? 16 : 28 })),
  }).toBlob();
  await deliverFile(blob, `${safeName(fileName)}.xlsx`, title);
};

/**
 * @param {object} options
 * @param {string} options.subtitle línea debajo del título (ej. fecha de generación)
 * @param {(value: number) => string} options.formatNumber formateador de montos
 * @param {string} [options.totalLabel] si se pasa, agrega una fila de total de la columna `amount`
 */
export const exportToPdf = async ({ fileName, title, subtitle, columns, items, formatNumber, totalLabel }) => {
  const [{ jsPDF }, { autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')]);
  const pdf = new jsPDF();

  pdf.setFontSize(16);
  pdf.text(title, 14, 18);
  pdf.setFontSize(10);
  pdf.setTextColor(110);
  pdf.text(subtitle, 14, 25);

  const body = items.map(item => columns.map(col => {
    const value = col.value(item);
    return col.type === 'number' ? formatNumber(Number(value) || 0) : (value ?? '');
  }));

  const amountIndex = columns.findIndex(col => col.key === 'amount');
  const foot = totalLabel && amountIndex >= 0
    ? [columns.map((col, i) => {
        if (i === 0) return totalLabel;
        if (i === amountIndex) return formatNumber(items.reduce((sum, item) => sum + (Number(col.value(item)) || 0), 0));
        return '';
      })]
    : undefined;

  autoTable(pdf, {
    startY: 30,
    head: [columns.map(col => col.header)],
    body,
    foot,
    headStyles: { fillColor: [10, 122, 70] },
    footStyles: { fillColor: [234, 242, 236], textColor: [23, 36, 29], fontStyle: 'bold' },
    columnStyles: Object.fromEntries(
      columns.map((col, i) => [i, col.type === 'number' ? { halign: 'right' } : {}])
    ),
  });

  await deliverFile(pdf.output('blob'), `${safeName(fileName)}.pdf`, title);
};
