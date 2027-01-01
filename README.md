# Bloom Stock Screening

Function 05 of Bloom, a set of separate tools for Indian markets. This one works entirely on its own.

Filter Indian companies by value, quality, growth, price trend and shareholding, with a plain filter language.

## What it does

- Filters such as `roe > 15 and (pe < 20 or sector = "Energy") and marketCap >= 5000 cr`
- Over 30 measures worked out from prices, quarterly results and shareholding
- Missing figures are reported separately and never counted as a pass or a fail
- Shows how many companies pass each condition on its own
- Large, mid and small company sizes by the AMFI list
- Consolidated and standalone results are never mixed, and results are not used before they were published
- Sector middle values, saved filters, CSV download

## Use it

**On a phone, tablet or computer.** Serve this folder from any web host, GitHub Pages included, and open `index.html`. Your browser can install it to the home screen, and it keeps working offline. Files you load stay on your device.

**On your own computer.** With Node 22.13 or newer and nothing to install:

```sh
npm start        # opens a local server and prints its address
npm test
node cli.js src/sample.json
```

Opening `index.html` by double-clicking does not work, because browsers block script modules on `file://` pages. Use `npm start`.

**From code.**

```js
import { run } from "./src/index.js";
const { summary, records, notes } = run(input);
```

`input` is `{ quotes, statements, ownership, companies, metrics, query, sector, minRevenue, sort, descending }`. `quotes`, `statements` and `ownership` are records from functions 01, 03 and 10. `companies` is `[{ key, name, sector }]`. `metrics` is a ready table of ratios, if you have one.

## Data

The page opens with sample data: invented companies, prices and events, always labelled. Load prices, results, a company list, shareholding, or a ready table of ratios as CSV.

## Rules and rates

The size cut-offs in `src/rules.js` are from the AMFI list in use since 1 August 2026: ₹1,06,000 crore for large and ₹33,664 crore for mid. AMFI publishes a new list every six months. Add it as a new dated entry.

## Files

| Path | Holds |
|---|---|
| `src/index.js` | The calculations. No network, storage or clock |
| `src/rules.js` | Dated rates and contract terms, each with its source |
| `src/page.js` | The page |
| `src/lib.js`, `src/kit.js`, `src/kit.css` | File reading, statistics, forms and charts |
| `shared/` | Unmodified copies of the Bloom contract files |
| `server.js` | Optional server for the Bloom dashboard (`POST /v2/run`) |
| `test/` | Tests, including published worked examples where there are any |

For study and record keeping. Not investment or tax advice. It places no orders.
