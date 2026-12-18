import { parseDelimitedText, ensureUniqueHeaders, detectDelimiter, DELIMITER_NAMES } from './csv.js';

const baseName = (name) => name.replace(/\.[^/.]+$/, '').replace(/[^a-zA-Z0-9_-]+/g, '_');

function sheetFromAoa(XLSX, ws) {
  // raw:false => every cell comes in as the text Excel displays ("00492" stays "00492",
  // dates look like they do in Excel). Nothing is typed until the user converts a column.
  const aoa = XLSX.utils.sheet_to_json(ws, { header: 1, defval: '', raw: false });
  if (aoa.length === 0) return { headers: [], rows: [] };
  const rawHeaders = aoa[0].map((h, idx) => (String(h).trim() ? String(h).trim() : `Column_${idx + 1}`));
  const headers = ensureUniqueHeaders(rawHeaders);
  const rows = aoa
    .slice(1)
    .filter((r) => r.some((cell) => String(cell).trim() !== ''))
    .map((r) => {
      const record = {};
      headers.forEach((h, idx) => {
        record[h] = r[idx] !== undefined && r[idx] !== null ? String(r[idx]) : '';
      });
      return record;
    });
  return { headers, rows };
}

/**
 * Reads an uploaded file into a "dataset":
 * { title, outputName, format, sheets, activeSheet, sourceText }
 * Returns { dataset, delimiter, message }. Throws on failure.
 */
export async function readDatasetFile(file, { XLSX, delimiter }) {
  const lower = file.name.toLowerCase();
  const base = baseName(file.name);

  if (lower.endsWith('.xlsx') || lower.endsWith('.xls')) {
    if (!XLSX) throw new Error('SheetJS library is still loading or unavailable. Try again in a moment or upload a CSV.');
    const wb = XLSX.read(await file.arrayBuffer(), { type: 'array' });
    if (wb.SheetNames.length === 0) throw new Error('Workbook has no sheets.');
    const sheets = {};
    wb.SheetNames.forEach((name) => {
      sheets[name] = sheetFromAoa(XLSX, wb.Sheets[name]);
    });
    const n = wb.SheetNames.length;
    return {
      dataset: {
        title: file.name,
        outputName: `${base}_cleaned`,
        format: 'xlsx',
        sheets,
        activeSheet: wb.SheetNames[0],
        sourceText: null,
      },
      delimiter,
      message: `Parsed "${file.name}" (${n} sheet${n > 1 ? 's' : ''}) in browser. All cells are plain text.`,
    };
  }

  const text = await file.text();
  const detected = detectDelimiter(text);
  const usedDelimiter = detected ?? (lower.endsWith('.tsv') ? '\t' : delimiter);
  const parsed = parseDelimitedText(text, usedDelimiter);
  const sheetName = base || 'Sheet1';
  const how = detected ? 'auto-detected' : 'default';
  return {
    dataset: {
      title: file.name,
      outputName: `${base}_cleaned`,
      format: 'csv',
      sheets: { [sheetName]: parsed },
      activeSheet: sheetName,
      sourceText: text,
    },
    delimiter: usedDelimiter,
    message: `Parsed "${file.name}" (${parsed.rows.length} rows, ${parsed.headers.length} columns, ${DELIMITER_NAMES[usedDelimiter]} delimiter ${how}). All cells are plain text.`,
  };
}
