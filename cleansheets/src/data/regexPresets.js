export const REGEX_PRESETS = [
  { name: 'Collapse Spaces', pattern: '\\s+', replacement: ' ', flags: 'g', desc: 'Turn multiple spaces/tabs into a single space' },
  { name: 'Extract Digits', pattern: '^.*?(\\d+(?:\\.\\d+)?).*$', replacement: '$1', flags: 'g', desc: 'Pull first number/ID from text' },
  { name: 'Strip Currency/Commas', pattern: '(?:NGN|USD|₦|\\$|€|,|\\s*(?:approx\\.|USD)\\s*)', replacement: '', flags: 'gi', desc: 'Clean numeric strings for math' },
  { name: 'Digits Only (Phone)', pattern: '\\D+', replacement: '', flags: 'g', desc: 'Remove dashes, spaces, parentheses' },
  { name: 'Extract Email Domain', pattern: '^[^@\\s]+@([^@\\s]+)$', replacement: '$1', flags: 'gi', desc: 'Keep only domain after @' },
  { name: 'Trim Edge Whitespace', pattern: '^\\s+|\\s+$', replacement: '', flags: 'g', desc: 'Remove leading and trailing spaces' },
];
