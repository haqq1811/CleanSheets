/**
 * The single "rules" object is the contract between UI panels and the pipeline.
 * Panels edit slices of it; lib/pipeline.js reads it. Add a new cleaning step =
 * add a slice here, a panel in components/, and a step in lib/pipeline.js.
 */
export const ALL = '__ALL__';

/** Starting config when a column is switched from Text to a typed column. */
export const TYPE_DEFAULTS = {
  number: { type: 'number', lenient: true, decimalSep: '.', decimals: '' },
  date: { type: 'date', order: 'auto', outputFormat: 'iso' },
};

export const DEFAULT_RULES = {
  regex: { enabled: true, targetCol: ALL, pattern: '\\s+', replacement: ' ', flags: 'g' },
  grep: { enabled: false, pattern: '', ignoreCase: true, invert: false },
  sed: { enabled: false, targetCol: ALL, pattern: '^\\s+|\\s+$', replacement: '', global: true, deleteRows: false },
  awk: { enabled: false, mode: 'reformat_fields', column: '', separator: ' | ', filterContains: '' },
  affix: { column: ALL, prefix: '', suffix: '' },
  renames: {},
  // Columns are plain text unless listed here: { [rawHeader]: { type: 'number' | 'date', ... } }
  types: {},
};

/** What "Reset Rules" restores: a clean slate, nothing transforms. */
export const EMPTY_RULES = {
  regex: { enabled: true, targetCol: ALL, pattern: '', replacement: '', flags: 'g' },
  grep: { enabled: false, pattern: '', ignoreCase: true, invert: false },
  sed: { enabled: false, targetCol: ALL, pattern: '', replacement: '', global: true, deleteRows: false },
  awk: { enabled: false, mode: 'reformat_fields', column: '', separator: ' | ', filterContains: '' },
  affix: { column: ALL, prefix: '', suffix: '' },
  renames: {},
  types: {},
};
