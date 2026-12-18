/**
 * Explicit, per-column type conversion. Nothing in the app calls this unless the user
 * switches a column from "Text" to "Number" or "Date". Every function is pure.
 *
 * Cell result shape: { status: 'ok' | 'failed' | 'empty', text?, typed?, reason? }
 *   text  = what CSV export and the preview show
 *   typed = what XLSX export writes as a real number / date cell
 */

// ---------- numbers ----------
const CURRENCY_CODES = 'NGN|USD|EUR|GBP|JPY|CAD|AUD|INR|ZAR|GHS|KES|CNY|CHF';
const LEAD_CODE = new RegExp(`^(?:${CURRENCY_CODES})\\s*`, 'i');
const TRAIL_CODE = new RegExp(`\\s*(?:${CURRENCY_CODES})$`, 'i');
const SYMBOLS = /[$€£¥₦₹₵]/g;

export function parseNumberText(raw, opts = {}) {
  const { lenient = true, decimalSep = '.', decimals = '' } = opts;
  let s = String(raw ?? '').trim();
  if (s === '') return { status: 'empty' };
  const fail = (reason) => ({ status: 'failed', reason });

  let negative = false;
  if (/^\(.*\)$/.test(s)) {
    negative = true;
    s = s.slice(1, -1).trim();
  }

  if (lenient) {
    s = s
      .replace(LEAD_CODE, '')
      .replace(SYMBOLS, '')
      .replace(TRAIL_CODE, '')
      .replace(/[\s\u00A0\u202F']/g, '');
  }

  const dec = decimalSep === ',' ? ',' : '.';
  const tho = dec === '.' ? ',' : '.';

  if (lenient && s.includes(tho)) {
    const grouped = new RegExp(`^[-+]?\\d{1,3}(?:\\${tho}\\d{3})+(?:\\${dec}\\d+)?$`);
    if (!grouped.test(s)) return fail('unexpected separator');
    s = s.split(tho).join('');
  }
  if (dec === ',') {
    if (s.includes('.')) return fail('unexpected "." (decimal separator is ",")');
    s = s.replace(',', '.');
  }

  if (!/^[-+]?(?:\d+\.?\d*|\.\d+)$/.test(s)) return fail('not a number');

  let sign = s.startsWith('-') ? '-' : '';
  if (negative && sign) return fail('double negative');
  if (negative) sign = '-';
  s = s.replace(/^[-+]/, '');

  const [intRaw, fracRaw = ''] = s.split('.');
  const leadingZeros = intRaw.length > 1 && intRaw.startsWith('0');
  const intNorm = intRaw.replace(/^0+(?=\d)/, '') || '0';
  if ((intNorm === '0' ? 0 : intNorm.length) + fracRaw.length > 15) {
    return fail('more than 15 digits (would lose precision)');
  }

  const places =
    decimals === '' || decimals === null || decimals === undefined
      ? null
      : Math.min(10, Math.max(0, parseInt(decimals, 10) || 0));
  let body = fracRaw ? `${intNorm}.${fracRaw}` : intNorm;
  if (places !== null) body = Number(`${intNorm}.${fracRaw || '0'}`).toFixed(places);

  const abs = Number(body);
  if (abs === 0) sign = '';
  return {
    status: 'ok',
    text: `${sign}${body}`,
    typed: { kind: 'number', value: sign ? -abs : abs, decimals: places },
    leadingZeros,
  };
}

// ---------- dates ----------
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const MONTH_ABBR = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const DATE_OUTPUT_FORMATS = {
  iso: { label: 'YYYY-MM-DD', excel: 'yyyy-mm-dd' },
  dmy: { label: 'DD/MM/YYYY', excel: 'dd/mm/yyyy' },
  mdy: { label: 'MM/DD/YYYY', excel: 'mm/dd/yyyy' },
  long: { label: 'D Mon YYYY', excel: 'd mmm yyyy' },
};

const pad = (n) => String(n).padStart(2, '0');

export function formatDate({ y, m, d }, format = 'iso') {
  if (format === 'dmy') return `${pad(d)}/${pad(m)}/${y}`;
  if (format === 'mdy') return `${pad(m)}/${pad(d)}/${y}`;
  if (format === 'long') return `${d} ${MONTH_ABBR[m - 1]} ${y}`;
  return `${y}-${pad(m)}-${pad(d)}`;
}

/** Excel stores dates as days since 1899-12-30. Computed in UTC so time zones can't shift it. */
export function excelSerial(y, m, d) {
  return Math.round((Date.UTC(y, m - 1, d) - Date.UTC(1899, 11, 30)) / 86400000);
}

function monthFromWord(word) {
  const w = word.toLowerCase();
  if (w.length < 3) return 0;
  const idx = MONTHS.findIndex((name) => name.startsWith(w));
  return idx + 1; // 0 when not a month
}

function fullYear(text) {
  const n = Number(text);
  if (text.length === 4) return n;
  return n < 70 ? 2000 + n : 1900 + n;
}

function validDate(y, m, d) {
  if (y < 1000 || y > 9999 || m < 1 || m > 12 || d < 1 || d > 31) return false;
  const dt = new Date(Date.UTC(y, m - 1, d));
  return dt.getUTCFullYear() === y && dt.getUTCMonth() === m - 1 && dt.getUTCDate() === d;
}

/** Splits a date string into parts without deciding day/month order. */
export function tokenizeDate(raw) {
  const s = String(raw ?? '').trim();
  if (!s) return null;
  let m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[T ]\d{1,2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2})?)?$/);
  if (m) return { kind: 'ymd', y: +m[1], m: +m[2], d: +m[3] };
  m = s.match(/^(\d{1,2})[-/. ](\d{1,2})[-/. ](\d{4}|\d{2})$/);
  if (m) return { kind: 'num', a: +m[1], b: +m[2], y: fullYear(m[3]) };
  m = s.match(/^(\d{1,2})(?:st|nd|rd|th)?[-/. ]+([A-Za-z]{3,9})\.?,?[-/. ]+(\d{4}|\d{2})$/);
  if (m) {
    const mo = monthFromWord(m[2]);
    if (mo) return { kind: 'named', y: fullYear(m[3]), m: mo, d: +m[1] };
  }
  m = s.match(/^([A-Za-z]{3,9})\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(\d{4}|\d{2})$/);
  if (m) {
    const mo = monthFromWord(m[1]);
    if (mo) return { kind: 'named', y: fullYear(m[3]), m: mo, d: +m[2] };
  }
  return { kind: 'invalid' };
}

/**
 * Looks at the whole column to decide day/month order. Never guesses:
 * returns order=null with note 'ambiguous' or 'conflict' when the data can't settle it.
 */
export function inferDateOrder(tokens) {
  let dmy = false;
  let mdy = false;
  let anyNumeric = false;
  for (const t of tokens) {
    if (t && t.kind === 'num') {
      anyNumeric = true;
      if (t.a > 12 && t.a <= 31) dmy = true;
      if (t.b > 12 && t.b <= 31) mdy = true;
    }
  }
  if (!anyNumeric) return { order: null, note: '' };
  if (dmy && mdy) return { order: null, note: 'conflict' };
  if (dmy) return { order: 'dmy', note: '' };
  if (mdy) return { order: 'mdy', note: '' };
  return { order: null, note: 'ambiguous' };
}

function resolveToken(t, order, note) {
  const fail = (reason) => ({ ok: false, reason });
  if (t.kind === 'invalid') return fail('unrecognised date format');
  let y;
  let m;
  let d;
  if (t.kind === 'num') {
    if (!order) {
      return fail(note === 'conflict' ? 'mixed day/month orders in this column — pick one' : 'day/month order is unclear — pick DMY or MDY');
    }
    if (order === 'dmy') {
      d = t.a;
      m = t.b;
    } else {
      m = t.a;
      d = t.b;
    }
    y = t.y;
  } else {
    ({ y, m, d } = t);
  }
  if (!validDate(y, m, d)) return fail('not a real calendar date');
  return { ok: true, y, m, d };
}

// ---------- column level ----------
/**
 * values: array of strings (already cleaned text). cfg: { type: 'number' | 'date', ... }
 * Returns { cells, summary } where cells[i] lines up with values[i].
 */
export function convertColumn(values, cfg) {
  const summary = {
    type: cfg.type,
    converted: 0,
    failed: 0,
    empty: 0,
    failedExamples: [],
    leadingZerosLost: 0,
    leadingZeroExample: null,
    order: null,
    orderNote: '',
  };
  const noteFailure = (value, reason) => {
    summary.failed++;
    if (summary.failedExamples.length < 3) summary.failedExamples.push({ value: String(value), reason });
  };

  let cells;
  if (cfg.type === 'number') {
    cells = values.map((v) => {
      const r = parseNumberText(v, cfg);
      if (r.status === 'empty') {
        summary.empty++;
        return { status: 'empty' };
      }
      if (r.status === 'failed') {
        noteFailure(v, r.reason);
        return { status: 'failed', reason: r.reason };
      }
      summary.converted++;
      if (r.leadingZeros) {
        summary.leadingZerosLost++;
        if (!summary.leadingZeroExample) summary.leadingZeroExample = { from: String(v).trim(), to: r.text };
      }
      return { status: 'ok', text: r.text, typed: r.typed };
    });
  } else {
    const tokens = values.map(tokenizeDate);
    let order = cfg.order || 'auto';
    let note = '';
    if (order === 'auto') ({ order, note } = inferDateOrder(tokens));
    summary.order = order;
    summary.orderNote = note;
    const format = cfg.outputFormat || 'iso';
    cells = values.map((v, i) => {
      const t = tokens[i];
      if (!t) {
        summary.empty++;
        return { status: 'empty' };
      }
      const r = resolveToken(t, order, note);
      if (!r.ok) {
        noteFailure(v, r.reason);
        return { status: 'failed', reason: r.reason };
      }
      summary.converted++;
      return { status: 'ok', text: formatDate(r, format), typed: { kind: 'date', y: r.y, m: r.m, d: r.d, format } };
    });
  }
  return { cells, summary };
}
