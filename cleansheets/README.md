# CleanSheets

Serverless CSV/XLSX cleaning in the browser. Everything runs client-side; build output is static files.

## Run

```bash
npm install
npm run dev        # local dev server (also reachable on your LAN)
npm run build      # static site in dist/ — drop on GitHub Pages / Netlify / Cloudflare Pages
npm test           # unit tests for the pure logic (no browser needed)
```

## Deploy to GitHub Pages

1. Push to a GitHub repo with a `main` branch.
2. Repo **Settings > Pages > Build and deployment > Source: GitHub Actions**.
3. Every push to `main` runs `npm test`, builds, and publishes. A failing test blocks the deploy.

`vite.config.js` uses `base: './'`, so it works under `https://<user>.github.io/<repo>/` without changes.
Run `npm install` once locally and commit `package-lock.json`; then you can switch the workflow to `npm ci`.

## Data rules (do not break these)

- Everything imports as plain text. CSV cells are never typed; XLSX is read with `raw: false`, so cells arrive as the text Excel shows.
- A column becomes a Number or Date only through the **Convert Column Types** panel (`rules.types`). Back to Text = undo.
- Conversion never guesses: unparseable cells stay as their original text and are counted; ambiguous day/month columns are not converted until the user picks an order.
- CSV export is always text. XLSX export writes converted columns as real number/date cells and everything else as text.

## Structure

```
src/
  App.jsx                 only file that wires everything together
  config.js               preview limits
  hooks/
    useSheetJs.js         loads SheetJS from CDN
    useDataset.js         loaded file/sample, sheets, delimiter
    useRules.js           the `rules` object + update helpers
  lib/                    PURE JS, no React, unit-tested
    csv.js                parse / serialize / unique headers / delimiter detection
    convert.js            explicit Number/Date conversion (pure)
    regex.js              safe RegExp builder
    rules.js              DEFAULT_RULES / EMPTY_RULES (the contract)
    pipeline.js           compileRules, computeOutputHeaders, runPipeline
    shellCommand.js       sed reference string
    importers.js          File -> dataset
    exporters.js          cleaned rows -> .csv / .xlsx download
  data/                   samples + regex presets
  components/             presentational panels (props in, callbacks out)
    SedPanel, RegexPanel, ConvertPanel, ExportBar (last thing on the page), ...
    tables/               DiffTable, SideBySideTable, CleanedTable
tests/                  lib.test.js, convert.test.js
```

## Data flow

```
file/sample -> useDataset -> { headers, rows }
                                   |
useRules -> rules ---> compileRules -> runPipeline -> { items, cleanedRows, stats }
                                   |                         |
                         buildShellCommand            panels + exporters
```

Panels never touch each other. They receive a slice of `rules` and call `update(key, patch)`.

## Adding a cleaning step (example: "dedupe rows")

1. `lib/rules.js` — add `dedupe: { enabled: false, column: ALL }` to DEFAULT_RULES and EMPTY_RULES.
2. `lib/pipeline.js` — add the step inside `runPipeline` (and a stat if you want a counter).
3. `components/DedupePanel.jsx` — props `{ rule, onChange, headers }`; mount it in `App.jsx`.
4. Add a test in `tests/lib.test.js`.

## Adding a new file format (example: JSON)

Add a branch in `lib/importers.js` returning the same `{ dataset, delimiter, message }` shape, and add the extension to the `accept` list in `SourcePanel.jsx`.
