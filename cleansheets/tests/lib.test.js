import test from 'node:test';
import assert from 'node:assert/strict';
import { parseDelimitedText, ensureUniqueHeaders, serializeCsv } from '../src/lib/csv.js';
import { compileRules, computeOutputHeaders, runPipeline } from '../src/lib/pipeline.js';
import { DEFAULT_RULES } from '../src/lib/rules.js';
import { buildShellCommand } from '../src/lib/shellCommand.js';
import { SAMPLE_DATASETS } from '../src/data/samples.js';

const sheet = SAMPLE_DATASETS.orders_csv.sheets.Orders;
const off = (extra = {}) => ({ ...DEFAULT_RULES, regex: { ...DEFAULT_RULES.regex, enabled: false }, ...extra });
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
  const back = parseDelimitedText(serializeCsv(['a', 'b'], [{ a: 'x,1', b: 'q"r' }]));
  assert.equal(back.rows[0].a, 'x,1');
  assert.equal(back.rows[0].b, 'q"r');
});

test('headers: duplicates and blanks are made unique', () => {
  assert.deepEqual(ensureUniqueHeaders(['a', 'a', 'a_2', '']), ['a', 'a_2', 'a_2_2', 'Column']);
});

test('rules: grep and awk are gone', () => {
  assert.equal('grep' in DEFAULT_RULES, false);
  assert.equal('awk' in DEFAULT_RULES, false);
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

test('sed substitutes in one column only', () => {
  const r = run(off({ sed: { ...DEFAULT_RULES.sed, enabled: true, pattern: '^\\s+|\\s+$', replacement: '', targetCol: 'order_raw' } }));
  assert.equal(r.cleanedRows[0].order_raw, 'INV #00492 - Express');
  assert.equal(r.cleanedRows[0].customer_name, 'ada   okafor');
});

test('sed /d deletes rows and counts them', () => {
  const r = run(off({ sed: { ...DEFAULT_RULES.sed, enabled: true, pattern: 'CANCELLED', targetCol: 'status_tag', deleteRows: true } }));
  assert.equal(r.stats.outputRows, 5);
  assert.equal(r.stats.sedDeletedRowsCount, 1);
});

test('sed /d with a negative lookahead keeps only matching rows', () => {
  const r = run(off({ sed: { ...DEFAULT_RULES.sed, enabled: true, pattern: '^(?!.*PAID)', targetCol: 'status_tag', deleteRows: true } }));
  assert.equal(r.stats.outputRows, 3);
});

test('rename + prefix/suffix apply on the renamed output column', () => {
  const r = run(off({ renames: { order_raw: 'order' }, affix: { column: 'order_raw', prefix: 'X-', suffix: '' } }));
  assert.equal(r.cleanedRows[1].order, 'X-INV #00493-Standard');
  assert.equal(r.cleanedRows[1].customer_name, 'tunde   balogun');
});

test('shell command mirrors the sed rule', () => {
  const rules = off({ sed: { ...DEFAULT_RULES.sed, enabled: true, pattern: 'a+', replacement: 'b', global: true } });
  assert.match(buildShellCommand({ rules, fileName: 'x' }), /sed -E 's\/a\+\/b\/g'/);
  assert.equal(buildShellCommand({ rules: off(), fileName: 'x' }), 'cat "x.csv"');
});
