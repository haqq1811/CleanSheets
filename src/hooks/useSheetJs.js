import { useEffect, useState } from 'react';

const SHEETJS_URL = 'https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js';

/** Loads SheetJS from CDN once. Returns { xlsx (library or null), ready, error }. */
export function useSheetJs() {
  const [ready, setReady] = useState(() => typeof window !== 'undefined' && Boolean(window.XLSX));
  const [error, setError] = useState('');

  useEffect(() => {
    if (window.XLSX) {
      setReady(true);
      return undefined;
    }

    const existing = document.querySelector('script[data-sheetjs="true"]');
    if (existing) {
      const onLoad = () => setReady(true);
      const onError = () => setError('Failed to load XLSX parser library.');
      existing.addEventListener('load', onLoad);
      existing.addEventListener('error', onError);
      return () => {
        existing.removeEventListener('load', onLoad);
        existing.removeEventListener('error', onError);
      };
    }

    const script = document.createElement('script');
    script.src = SHEETJS_URL;
    script.async = true;
    script.dataset.sheetjs = 'true';
    script.onload = () => setReady(true);
    script.onerror = () => setError('Could not load SheetJS from CDN. CSV parsing still works offline.');
    document.head.appendChild(script);
    return undefined;
  }, []);

  return { xlsx: ready ? window.XLSX : null, ready, error };
}
