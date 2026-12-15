/** Makes every header non-empty and unique: a, a -> a, a_2 */
export function ensureUniqueHeaders(rawHeaders) {
  const used = new Set();
  const counts = {};
  return rawHeaders.map((name) => {
    const base = String(name ?? '').trim() || 'Column';
    let n = counts[base] || 1;
    let candidate = base;
    while (used.has(candidate)) {
      n += 1;
      candidate = `${base}_${n}`;
    }
    counts[base] = n;
    used.add(candidate);
    return candidate;
  });
}

/**
 * RFC-4180 style CSV/TSV parser: quoted fields, escaped quotes (""),
 * embedded delimiters and newlines. Returns { headers, rows } with rows as objects.
 */
export function parseDelimitedText(text, delimiter = ',') {
  const rows = [];
  let currentRow = [];
  let currentField = '';
  let inQuotes = false;

  const normalized = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');

  for (let i = 0; i < normalized.length; i++) {
    const char = normalized[i];
    const nextChar = normalized[i + 1];

    if (inQuotes) {
      if (char === '"' && nextChar === '"') {
        currentField += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        currentField += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === delimiter) {
      currentRow.push(currentField);
      currentField = '';
    } else if (char === '\n') {
      currentRow.push(currentField);
      if (currentRow.some((cell) => cell.trim() !== '')) rows.push(currentRow);
      currentRow = [];
      currentField = '';
    } else {
      currentField += char;
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField);
    if (currentRow.some((cell) => cell.trim() !== '')) rows.push(currentRow);
  }

  if (rows.length === 0) return { headers: [], rows: [] };

  const rawHeaders = rows[0].map((h, idx) => (h && h.trim() ? h.trim() : `Column_${idx + 1}`));
  const headers = ensureUniqueHeaders(rawHeaders);

  const records = rows.slice(1).map((r) => {
    const obj = {};
    headers.forEach((h, idx) => {
      obj[h] = r[idx] !== undefined ? String(r[idx]) : '';
    });
    return obj;
  });

  return { headers, rows: records };
}

export function serializeCsv(headers, rows, delimiter = ',') {
  const escapeCell = (val) => {
    const str = val === null || val === undefined ? '' : String(val);
    if (str.includes('"') || str.includes(delimiter) || str.includes('\n')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const lines = [headers.map(escapeCell).join(delimiter)];
  for (const row of rows) {
    lines.push(headers.map((h) => escapeCell(row[h] ?? '')).join(delimiter));
  }
  return lines.join('\n');
}

export const DELIMITER_NAMES = { ',': 'comma', ';': 'semicolon', '\t': 'tab', '|': 'pipe' };

/**
 * Guesses the delimiter from the first ~30 rows (quote-aware).
 * The winner is the candidate whose per-row count is most consistent; returns null when no
 * candidate appears at all (e.g. a single-column file) so callers can fall back to a default.
 */
export function detectDelimiter(text, candidates = [',', ';', '\t', '|']) {
  const full = String(text ?? '');
  const sample = full.replace(/^\uFEFF/, '').slice(0, 20000);
  const complete = full.length <= 20000;
  const perRow = [];
  const fresh = () => Object.fromEntries(candidates.map((c) => [c, 0]));
  let counts = fresh();
  let hasContent = false;
  let inQuotes = false;

  const endRow = () => {
    if (hasContent) perRow.push(counts);
    counts = fresh();
    hasContent = false;
  };

  for (let i = 0; i < sample.length && perRow.length < 30; i++) {
    const ch = sample[i];
    if (ch === '"') {
      if (inQuotes && sample[i + 1] === '"') i++;
      else inQuotes = !inQuotes;
      hasContent = true;
      continue;
    }
    if (inQuotes) continue;
    if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && sample[i + 1] === '\n') i++;
      endRow();
      continue;
    }
    if (ch in counts) counts[ch]++;
    if (ch.trim() !== '') hasContent = true;
  }
  if (complete) endRow();

  let best = null;
  for (const c of candidates) {
    const freq = {};
    perRow.forEach((r) => {
      if (r[c] > 0) freq[r[c]] = (freq[r[c]] || 0) + 1;
    });
    let mode = 0;
    let consistent = 0;
    for (const [n, f] of Object.entries(freq)) {
      if (f > consistent || (f === consistent && Number(n) > mode)) {
        consistent = f;
        mode = Number(n);
      }
    }
    if (!mode) continue;
    if (!best || consistent > best.consistent || (consistent === best.consistent && mode > best.mode)) {
      best = { c, consistent, mode };
    }
  }
  return best ? best.c : null;
}
