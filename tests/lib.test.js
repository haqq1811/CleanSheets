import test from 'node:test';
import assert from 'node:assert/strict';
import { parseDelimitedText, ensureUniqueHeaders, serializeCsv } from '../src/lib/csv.js';
import { compileRules, computeOutputHeaders, runPipeline, resolveAwkColumn } from '../src/lib/pipeline.js';
import { DEFAULT_RULES, ALL } from '../src/lib/rules.js';
import { buildShellCommand } from '../src/lib/shellCommand.js';
import { SAMPLE_DATASETS } from '../src/data/samples.js';

const sheet = SAMPLE_DATASETS.orders_csv.sheets.Orders;
const off = (extra = {}) => ({
  ...DEFAULT_RULES,
  regex: { ...DEFAULT_RULES.regex, enabled: false },
  ...extra,
});
function run(rules, s = sheet) {
  const compiled = compileRules(rules);
  const outputHeaders = computeOutputHeaders(s.headers, rules.renames);
  return runPipeline({ headers: s.headers, rows: s.rows, outputHeaders, rules, compiled });
}

test('csv: quoted commas, quotes and newlines survive', () => {
  const { headers, rows } = parseDelimitedText('a,b\n"x,1","line\nbreak"\n"say ""hi""",z\n');
  assert.deepEqual(headers, ['a', 'b']);
  assert.equal(rows[0].a, 'x,1');
  assert.equal(rows[0].b, 'line\nbreak');
  assert.equal(rows[1].a, 'say "hi"');
});

test('csv: BOM stripped, CRLF handled, blank lines skipped', () => {
  const { headers, rows } = parseDelimitedText('\uFEFFa,b\r\n1,2\r\n\r\n3,4\r\n');
  assert.deepEqual(headers, ['a', 'b']);
  assert.equal(rows.length, 2);
});

test('csv: round trip', () => {
  const text = serializeCsv(['a', 'b'], [{ a: 'x,1', b: 'q"r' }]);
  const back = parseDelimitedText(text);
  assert.equal(back.rows[0].a, 'x,1');
  assert.equal(back.rows[0].b, 'q"r');
});

test('headers: duplicates and blanks are made unique', () => {
  assert.deepEqual(ensureUniqueHeaders(['a', 'a', 'a_2', '']), ['a', 'a_2', 'a_2_2', 'Column']);
});

test('regex default collapses whitespace but does not trim', () => {
  const r = run(DEFAULT_RULES);
  assert.equal(r.cleanedRows[0].order_raw, ' INV #00492 - Express ');
  assert.equal(r.cleanedRows[0].customer_name, 'ada okafor');
});

test('invalid regex reports an error and is skipped', () => {
  const rules = { ...DEFAULT_RULES, regex: { ...DEFAULT_RULES.regex, pattern: '(' } };
  const c = compileRules(rules);
  assert.ok(c.regex.error.length > 0);
  assert.equal(c.regex.regex, null);
  assert.equal(run(rules).items.length, 6);
});

test('grep -v removes matching rows', () => {
  const r = run(off({ grep: { enabled: true, pattern: 'CANCELLED', ignoreCase: true, invert: true } }));
  assert.equal(r.stats.outputRows, 5);
  assert.equal(r.stats.grepFilteredOutCount, 1);
});

test('sed /d deletes rows and counts them', () => {
  const r = run(off({ sed: { ...DEFAULT_RULES.sed, enabled: true, pattern: 'CANCELLED', targetCol: 'status_tag', deleteRows: true } }));
  assert.equal(r.stats.outputRows, 5);
  assert.equal(r.stats.sedDeletedRowsCount, 1);
});

test('awk toupper on a column', () => {
  const r = run(off({ awk: { ...DEFAULT_RULES.awk, enabled: true, mode: 'upper_col', column: 'customer_name' } }));
  assert.equal(r.cleanedRows[0].customer_name, 'ADA   OKAFOR');
});

test('awk filter on any column keeps only matches (case-insensitive)', () => {
  const r = run(off({ awk: { ...DEFAULT_RULES.awk, enabled: true, mode: 'filter_expr', column: ALL, filterContains: 'pending' } }));
  assert.equal(r.stats.outputRows, 2);
});

test('resolveAwkColumn: ALL only valid in filter mode, otherwise first header', () => {
  const h = sheet.headers;
  assert.equal(resolveAwkColumn({ mode: 'filter_expr', column: ALL }, h), ALL);
  assert.equal(resolveAwkColumn({ mode: 'upper_col', column: ALL }, h), h[0]);
  assert.equal(resolveAwkColumn({ mode: 'upper_col', column: '' }, h), h[0]);
});

test('rename + prefix/suffix apply on the renamed output column', () => {
  const r = run(off({ renames: { order_raw: 'order' }, affix: { column: 'order_raw', prefix: 'X-', suffix: '' } }));
  assert.equal(r.cleanedRows[1].order, 'X-INV #00493-Standard');
  assert.equal(r.cleanedRows[1].customer_name, 'tunde   balogun');
});

test('shell command mirrors grep flags', () => {
  const rules = off({ grep: { enabled: true, pattern: 'CANCELLED', ignoreCase: true, invert: true } });
  const cmd = buildShellCommand({ rules, headers: sheet.headers, fileName: 'x' });
  assert.match(cmd, /grep -i -v 'CANCELLED'/);
});
