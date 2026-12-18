import { serializeCsv } from './csv.js';
import { excelSerial, DATE_OUTPUT_FORMATS } from './convert.js';

export const safeFileName = (name) => (name || 'cleaned_data').trim().replace(/[^a-zA-Z0-9._-]+/g, '_');

function triggerDownload(blob, fileName) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', fileName);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/** Returns the file name. BOM added so Excel reads UTF-8 (₦, é, …) correctly. CSV is always text. */
export function downloadCsv({ headers, rows, delimiter, name }) {
  const fileName = `${safeFileName(name)}.csv`;
  const blob = new Blob(['\uFEFF' + serializeCsv(headers, rows, delimiter)], { type: 'text/csv;charset=utf-8;' });
  triggerDownload(blob, fileName);
  return fileName;
}

/** One XLSX cell: text stays text; converted columns become real number / date cells. */
export function toXlsxCell(text, typed) {
  if (typed && typed.kind === 'number') {
    const cell = { t: 'n', v: typed.value };
    if (typed.decimals !== null && typed.decimals !== undefined) {
      cell.z = typed.decimals > 0 ? `0.${'0'.repeat(typed.decimals)}` : '0';
    }
    return cell;
  }
  if (typed && typed.kind === 'date') {
    return { t: 'n', v: excelSerial(typed.y, typed.m, typed.d), z: (DATE_OUTPUT_FORMATS[typed.format] || DATE_OUTPUT_FORMATS.iso).excel };
  }
  return text;
}

export function downloadXlsx(XLSX, { headers, rows, typedRows, name, sheetName }) {
  const fileName = `${safeFileName(name)}.xlsx`;
  const aoa = [headers, ...rows.map((row, i) => headers.map((h) => toXlsxCell(row[h] ?? '', typedRows?.[i]?.[h])))];
  const ws = XLSX.utils.aoa_to_sheet(aoa);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, (sheetName || 'Cleaned').slice(0, 31));
  XLSX.writeFile(wb, fileName);
  return fileName;
}
