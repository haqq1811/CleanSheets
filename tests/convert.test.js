import test from 'node:test';
import assert from 'node:assert/strict';
import { parseNumberText, convertColumn, formatDate, excelSerial } from '../src/lib/convert.js';
import { detectDelimiter, parseDelimitedText } from '../src/lib/csv.js';
import { compileRules, computeOutputHeaders, runPipeline } from '../src/lib/pipeline.js';
import { DEFAULT_RULES, TYPE_DEFAULTS } from '../src/lib/rules.js';
import { toXlsxCell } from '../src/lib/exporters.js';
import { SAMPLE_DATASETS } from '../src/data/samples.js';

const num = (v, o) => parseNumberText(v, o);

test('number: currency symbols, codes and thousands separators', () => {
  assert.equal(num('NGN 45,500.00').text, '45500.00');
  assert.equal(num('₦18,250').text, '18250');
  assert.equal(num('$89.99 USD').text, '89.99');
  assert.equal(num('(5.00)').text, '-5.00');
  assert.equal(num('-$5').text, '-5');
});

test('number: european format needs decimalSep ","', () => {
  assert.equal(num('1.234,50', { decimalSep: ',' }).text, '1234.50');
  assert.equal(num('1.234,50').status, 'failed');
});

test('number: refuses text that merely contains digits', () => {
  for (const bad of ['approx. 10 days', '5-7 business days', 'Qty: 42 units', '1,2', 'n/a', '+234 (803) 555-0199']) {
    assert.equal(num(bad).status, 'failed', bad);
  }
});

test('number: strict mode rejects currency and separators', () => {
  assert.equal(num('$5', { lenient: false }).status, 'failed');
  assert.equal(num('1,000', { lenient: false }).status, 'failed');
  assert.equal(num('12.5', { lenient: false }).text, '12.5');
});

test('number: leading zeros are flagged when converting', () => {
  const r = num('00492');
  assert.equal(r.text, '492');
  assert.equal(r.leadingZeros, true);
  assert.equal(num('0.5').leadingZeros, false);
  assert.equal(num('0816 220 9087').leadingZeros, true);
});

test('number: decimals option and precision guard', () => {
  assert.equal(num('492', { decimals: '2' }).text, '492.00');
  assert.equal(num('0.5', { decimals: '0' }).text, '1');
  assert.equal(num('12345678901234567890').status, 'failed');
});

test('date: ISO, named months and real-date validation', () => {
  const run = (vals, cfg = {}) => convertColumn(vals, { ...TYPE_DEFAULTS.date, ...cfg }).cells.map((c) => c.text ?? c.status);
  assert.deepEqual(run(['2024-01-05', '5 Jan 2024', 'Jan 5, 2024', 'January 5th 2024']), ['2024-01-05', '2024-01-05', '2024-01-05', '2024-01-05']);
  assert.deepEqual(run(['31/02/2024']), ['failed']);
  assert.deepEqual(run(['', '2024-01-05']), ['empty', '2024-01-05']);
});

test('date: auto infers DMY from an unambiguous value in the column', () => {
  const { cells, summary } = convertColumn(['13/01/2024', '05/01/2024'], TYPE_DEFAULTS.date);
  assert.deepEqual(cells.map((c) => c.text), ['2024-01-13', '2024-01-05']);
  assert.equal(summary.order, 'dmy');
});

test('date: ambiguous or conflicting columns are never guessed', () => {
  const a = convertColumn(['05/01/2024'], TYPE_DEFAULTS.date);
  assert.equal(a.cells[0].status, 'failed');
  assert.equal(a.summary.orderNote, 'ambiguous');
  const b = convertColumn(['13/01/2024', '01/13/2024'], TYPE_DEFAULTS.date);
  assert.equal(b.summary.orderNote, 'conflict');
  assert.ok(b.cells.every((c) => c.status === 'failed'));
  const c = convertColumn(['05/01/2024'], { ...TYPE_DEFAULTS.date, order: 'mdy' });
  assert.equal(c.cells[0].text, '2024-05-01');
});

test('date: output formats and Excel serials', () => {
  assert.equal(formatDate({ y: 2024, m: 1, d: 5 }, 'dmy'), '05/01/2024');
  assert.equal(formatDate({ y: 2024, m: 1, d: 5 }, 'mdy'), '01/05/2024');
  assert.equal(formatDate({ y: 2024, m: 1, d: 5 }, 'long'), '5 Jan 2024');
  assert.equal(excelSerial(2024, 1, 5), 45296);
});

test('xlsx cells: text stays text, converted columns become numbers/dates', () => {
  assert.equal(toXlsxCell('00492', undefined), '00492');
  assert.deepEqual(toXlsxCell('492.50', { kind: 'number', value: 492.5, decimals: 2 }), { t: 'n', v: 492.5, z: '0.00' });
  assert.deepEqual(toXlsxCell('2024-01-05', { kind: 'date', y: 2024, m: 1, d: 5, format: 'iso' }), { t: 'n', v: 45296, z: 'yyyy-mm-dd' });
});

test('delimiter detection', () => {
  assert.equal(detectDelimiter('a;b;c\n1;2;3\n'), ';');
  assert.equal(detectDelimiter('a\tb\n1\t2\n'), '\t');
  assert.equal(detectDelimiter('a|b\n1|2\n'), '|');
  assert.equal(detectDelimiter('a,b\n"x;y;z",2\n'), ',');
  assert.equal(detectDelimiter('name;note\nx;"a,b,c"\n'), ';');
  assert.equal(detectDelimiter('a;b\n1,5;2,5\n'), ';');
  assert.equal(detectDelimiter('hello\nworld\n'), null);
  const { headers } = parseDelimitedText('a;b\n1;2\n', detectDelimiter('a;b\n1;2\n'));
  assert.deepEqual(headers, ['a', 'b']);
});

// ---- pipeline integration ----
const sheet = SAMPLE_DATASETS.orders_csv.sheets.Orders;
function run(rules) {
  const compiled = compileRules(rules);
  const outputHeaders = computeOutputHeaders(sheet.headers, rules.renames);
  return runPipeline({ headers: sheet.headers, rows: sheet.rows, outputHeaders, rules, compiled });
}
const noRegex = { ...DEFAULT_RULES, regex: { ...DEFAULT_RULES.regex, enabled: false } };

test('pipeline: with no types, every value stays exactly as text', () => {
  const r = run(noRegex);
  assert.deepEqual(r.cleanedRows[0], sheet.rows[0]);
  assert.deepEqual(r.convertReport, {});
  assert.deepEqual(r.typedRows[0], {});
});

test('pipeline: explicit Number conversion is visible and reported', () => {
  const r = run({ ...noRegex, types: { amount_raw: { ...TYPE_DEFAULTS.number } } });
  assert.equal(r.cleanedRows[0].amount_raw, '45500.00');
  assert.equal(r.cleanedRows[1].amount_raw, '18250');
  assert.ok(r.items[0].changedCols.has('amount_raw'));
  assert.equal(r.typedRows[0].amount_raw.value, 45500);
  assert.equal(r.convertReport.amount_raw.converted, 6);
  assert.equal(r.convertReport.amount_raw.failed, 0);
  assert.equal(r.cleanedRows[0].customer_name, sheet.rows[0].customer_name);
});

test('pipeline: failed cells stay as original text and are counted', () => {
  const r = run({ ...noRegex, types: { status_tag: { ...TYPE_DEFAULTS.number } } });
  assert.equal(r.cleanedRows[0].status_tag, '[PAID] priority');
  assert.equal(r.convertReport.status_tag.failed, 6);
  assert.equal(r.convertReport.status_tag.converted, 0);
});

test('pipeline: converting an ID column warns about lost leading zeros', () => {
  const rows = [{ id: '00492' }, { id: '00493' }, { id: '1234' }];
  const rules = { ...noRegex, types: { id: { ...TYPE_DEFAULTS.number } } };
  const out = runPipeline({ headers: ['id'], rows, outputHeaders: ['id'], rules, compiled: compileRules(rules) });
  assert.equal(out.convertReport.id.leadingZerosLost, 2);
  assert.deepEqual(out.convertReport.id.leadingZeroExample, { from: '00492', to: '492' });
  assert.deepEqual(out.cleanedRows.map((x) => x.id), ['492', '493', '1234']);
});
