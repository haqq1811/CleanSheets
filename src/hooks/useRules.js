import { useCallback, useState } from 'react';
import { DEFAULT_RULES, EMPTY_RULES, TYPE_DEFAULTS } from '../lib/rules';

/** Owns the rules object. Panels call update('regex', { pattern: '...' }). */
export function useRules() {
  const [rules, setRules] = useState(DEFAULT_RULES);

  const update = useCallback((key, patch) => {
    setRules((prev) => ({ ...prev, [key]: { ...prev[key], ...patch } }));
  }, []);

  const setRename = useCallback((header, value) => {
    setRules((prev) => ({ ...prev, renames: { ...prev.renames, [header]: value } }));
  }, []);

  const clearRenames = useCallback(() => {
    setRules((prev) => ({ ...prev, renames: {} }));
  }, []);

  // 'text' removes the column from rules.types (= back to plain text, i.e. undo).
  const setColumnType = useCallback((col, type) => {
    setRules((prev) => {
      const types = { ...prev.types };
      if (type === 'text') delete types[col];
      else types[col] = { ...TYPE_DEFAULTS[type] };
      return { ...prev, types };
    });
  }, []);

  const updateColumnType = useCallback((col, patch) => {
    setRules((prev) => ({ ...prev, types: { ...prev.types, [col]: { ...prev.types[col], ...patch } } }));
  }, []);

  // New file / sheet / delimiter: headers may differ, so per-column settings no longer apply.
  const clearColumnSettings = useCallback(() => {
    setRules((prev) => ({ ...prev, renames: {}, types: {} }));
  }, []);

  const reset = useCallback(() => setRules(EMPTY_RULES), []);

  return { rules, update, setRename, clearRenames, setColumnType, updateColumnType, clearColumnSettings, reset };
}
