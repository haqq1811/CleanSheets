import { useCallback, useMemo, useState } from 'react';

import { useSheetJs } from './hooks/useSheetJs';
import { useRules } from './hooks/useRules';
import { useDataset } from './hooks/useDataset';

import { compileRules, computeOutputHeaders, runPipeline } from './lib/pipeline';
import { buildShellCommand } from './lib/shellCommand';
import { serializeCsv } from './lib/csv';
import { downloadCsv, downloadXlsx } from './lib/exporters';

import StatusBanner from './components/StatusBanner';
import SourcePanel from './components/SourcePanel';
import NamingPanel from './components/NamingPanel';
import RegexPanel from './components/RegexPanel';
import SedPanel from './components/SedPanel';
import ConvertPanel from './components/ConvertPanel';
import StatsStrip from './components/StatsStrip';
import PreviewPanel from './components/PreviewPanel';
import RawSourceViewer from './components/RawSourceViewer';
import ExportBar from './components/ExportBar';

/**
 * App is the only place where the pieces meet:
 *   useDataset  -> headers/rows
 *   useRules    -> rules
 *   lib/*       -> pure compute (compile, run pipeline, shell command, export)
 *   components  -> dumb panels that receive data + callbacks
 */
export default function App() {
  const { xlsx, ready: xlsxReady, error: xlsxError } = useSheetJs();
  const { rules, update, setRename, clearRenames, setColumnType, updateColumnType, clearColumnSettings, reset } = useRules();

  const [banner, setBanner] = useState(null);
  const notify = useCallback((type, message) => setBanner({ type, message }), []);
  // Export feedback shows next to the export buttons (they sit at the bottom of the page).
  const [exportNote, setExportNote] = useState(null);

  const ds = useDataset({ xlsx, notify, onSourceChange: clearColumnSettings });
  const { dataset, headers, rows, delimiter } = ds;

  const compiled = useMemo(() => compileRules(rules), [rules]);
  const outputHeaders = useMemo(() => computeOutputHeaders(headers, rules.renames), [headers, rules.renames]);
  const pipeline = useMemo(
    () => runPipeline({ headers, rows, outputHeaders, rules, compiled }),
    [headers, rows, outputHeaders, rules, compiled]
  );
  const shellCommand = useMemo(
    () => buildShellCommand({ rules, fileName: dataset.outputName }),
    [rules, dataset.outputName]
  );
  const rawText = useMemo(
    () => dataset.sourceText ?? serializeCsv(headers, rows, delimiter),
    [dataset.sourceText, headers, rows, delimiter]
  );

  function handleReset() {
    reset();
    notify('success', 'Reset all cleaning rules and column renames.');
  }

  function handleExport(format) {
    try {
      const payload = {
        headers: outputHeaders,
        rows: pipeline.cleanedRows,
        typedRows: pipeline.typedRows,
        name: dataset.outputName,
        sheetName: dataset.activeSheet,
        delimiter,
      };
      if (format === 'xlsx') {
        if (!xlsx) {
          setExportNote({ type: 'error', message: 'SheetJS not ready for XLSX export. Export as CSV instead.' });
          return;
        }
        setExportNote({ type: 'success', message: `Downloaded ${downloadXlsx(xlsx, payload)}` });
      } else {
        setExportNote({ type: 'success', message: `Downloaded ${downloadCsv(payload)}` });
      }
    } catch (err) {
      setExportNote({ type: 'error', message: `Export failed: ${err.message}` });
    }
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col selection:bg-emerald-500/30 selection:text-emerald-200">
      <StatusBanner banner={banner} libError={xlsxError} onDismiss={() => setBanner(null)} />

      <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 py-5 grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <section className="xl:col-span-5 space-y-4">
          <SourcePanel
            xlsxReady={xlsxReady}
            sheets={dataset.sheets}
            sheetNames={ds.sheetNames}
            activeSheet={dataset.activeSheet}
            delimiter={delimiter}
            onFile={ds.loadFile}
            onSample={ds.loadSample}
            onSheetSwitch={ds.switchSheet}
            onDelimiter={ds.changeDelimiter}
            canAutoDetect={ds.canAutoDetect}
            onAutoDetect={ds.autoDetectDelimiter}
          />
          <NamingPanel
            title={dataset.title}
            outputName={dataset.outputName}
            onTitle={ds.setTitle}
            onOutputName={ds.setOutputName}
            headers={headers}
            affix={rules.affix}
            onAffix={(patch) => update('affix', patch)}
            renames={rules.renames}
            onRename={setRename}
            onClearRenames={clearRenames}
          />
          <RegexPanel rule={rules.regex} onChange={(patch) => update('regex', patch)} headers={headers} error={compiled.regex.error} />
          <SedPanel
            rule={rules.sed}
            onChange={(patch) => update('sed', patch)}
            headers={headers}
            error={compiled.sed.error}
            shellCommand={shellCommand}
          />
          <ConvertPanel
            headers={headers}
            types={rules.types}
            report={pipeline.convertReport}
            onSetType={setColumnType}
            onChange={updateColumnType}
          />
        </section>

        <section className="xl:col-span-7 space-y-4">
          <StatsStrip stats={pipeline.stats} />
          <PreviewPanel
            items={pipeline.items}
            headers={headers}
            outputHeaders={outputHeaders}
            datasetTitle={dataset.title}
            outputName={dataset.outputName}
            sourceFormat={dataset.format}
            activeSheet={dataset.activeSheet}
            onReset={handleReset}
          />
          <RawSourceViewer sheetName={dataset.activeSheet} text={rawText} />
        </section>
      </main>

      <ExportBar
        rowCount={pipeline.stats.outputRows}
        xlsxReady={xlsxReady}
        note={exportNote}
        onExportCsv={() => handleExport('csv')}
        onExportXlsx={() => handleExport('xlsx')}
      />
    </div>
  );
}
