import { useCallback, useMemo, useState } from 'react';
import { parseDelimitedText, detectDelimiter, DELIMITER_NAMES } from '../lib/csv';
import { readDatasetFile } from '../lib/importers';
import { sampleToDataset } from '../data/samples';

const EMPTY_SHEET = { headers: [], rows: [] };

/**
 * Owns the loaded data: which file/sample, its sheets, the active sheet, the delimiter.
 * onSourceChange fires whenever the active headers may have changed (so renames can be cleared).
 */
export function useDataset({ xlsx, notify, onSourceChange }) {
  const [dataset, setDataset] = useState(() => sampleToDataset('orders_csv'));
  const [delimiter, setDelimiter] = useState(',');

  const sheet = useMemo(() => dataset.sheets[dataset.activeSheet] || EMPTY_SHEET, [dataset]);
  const sheetNames = useMemo(() => Object.keys(dataset.sheets), [dataset.sheets]);

  const loadSample = useCallback(
    (key) => {
      const next = sampleToDataset(key);
      if (!next) return;
      setDataset(next);
      onSourceChange?.();
      notify('success', `Loaded sample "${next.title}" (${next.sheets[next.activeSheet].rows.length} rows).`);
    },
    [notify, onSourceChange]
  );

  const loadFile = useCallback(
    async (file) => {
      if (!file) return;
      try {
        const result = await readDatasetFile(file, { XLSX: xlsx, delimiter });
        setDataset(result.dataset);
        setDelimiter(result.delimiter);
        onSourceChange?.();
        notify('success', result.message);
      } catch (err) {
        notify('error', `Error parsing "${file.name}": ${err.message || 'Unknown file error'}`);
      }
    },
    [xlsx, delimiter, notify, onSourceChange]
  );

  const switchSheet = useCallback(
    (name) => {
      setDataset((prev) => ({ ...prev, activeSheet: name }));
      onSourceChange?.();
    },
    [onSourceChange]
  );

  // For uploaded CSVs we keep the original text, so changing the delimiter re-parses the real source.
  // For samples/XLSX the delimiter only affects export + the raw viewer.
  const changeDelimiter = useCallback(
    (next) => {
      setDelimiter(next);
      if (dataset.format === 'csv' && dataset.sourceText && dataset.sourceText.trim()) {
        const parsed = parseDelimitedText(dataset.sourceText, next);
        setDataset((prev) => ({ ...prev, sheets: { ...prev.sheets, [prev.activeSheet]: parsed } }));
        onSourceChange?.();
      }
    },
    [dataset.format, dataset.sourceText, onSourceChange]
  );

  const canAutoDetect = dataset.format === 'csv' && Boolean(dataset.sourceText);

  const autoDetectDelimiter = useCallback(() => {
    if (!canAutoDetect) return;
    const found = detectDelimiter(dataset.sourceText);
    if (!found) {
      notify('error', 'Could not detect a delimiter. Pick one manually.');
      return;
    }
    changeDelimiter(found);
    notify('success', `Detected ${DELIMITER_NAMES[found]} delimiter.`);
  }, [canAutoDetect, dataset.sourceText, changeDelimiter, notify]);

  const setTitle = useCallback((title) => setDataset((p) => ({ ...p, title })), []);
  const setOutputName = useCallback((outputName) => setDataset((p) => ({ ...p, outputName })), []);

  return {
    dataset,
    headers: sheet.headers,
    rows: sheet.rows,
    sheetNames,
    delimiter,
    loadSample,
    loadFile,
    switchSheet,
    changeDelimiter,
    canAutoDetect,
    autoDetectDelimiter,
    setTitle,
    setOutputName,
  };
}
