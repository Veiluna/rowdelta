# RowDelta v1.30.0

[Try online (latest)](https://veiluna.github.io/rowdelta/) · [Download offline HTML v1.30.0](https://github.com/Veiluna/rowdelta/releases/download/v1.30.0/rowdelta.html) · [中文说明](README.zh-CN.md)

**Download value-free review summary**. Download `rowdelta.html` and double-click it, or open source `index.html`. Click **Try the sample**, then use **Local review workbench → Download value-free review summary → Run review**. Zero install; the downloaded HTML works offline.

The built-in inventory demo produces **1 added, 1 removed, 2 changed, 1 unchanged and 0 unresolved entries**. The downloadable duplicate-key CSV fixture has different results, documented in the [comparison reference](docs/COMPARISON_REFERENCE.md). Each review view explains a separate question while retaining the same comparison and original source lines.

## Local review workflow

1. Load or paste Before and After CSV, select keys and rules, then Compare.
2. Select a view in **Local review workbench** and click **Run review**. Views cover the full comparison, independently of existing text/type/field filters.
3. For physical-line lookup, choose Before or After and the positive starting line of a source record. A multiline quoted record is located by its start line.
- For exact modification width, enter the number of known changed fields; only Changed entries participate.
- For source-side evidence, choose Before or After; entries without records on that side are omitted.
- For exact keys, enter a JSON array of strings in selected-key order, e.g. `["SKU-001"]`. Matching uses original text; `01` and `1` differ. Keys are used for lookup but omitted from the summary output.
- **Review synthetic demo** resets to the built-in example and computes its review summary through the real comparison pipeline.
- **Download value-free summary** saves aggregate full-comparison counts, with no cell values, key tuples or source filenames. Saving requires clicking the button.

## Available review views

- **Change type totals** (`types`)
- **Status proportions** (`shares`)
- **Matched physical line index** (`index`)
- **Locate a physical source line** (`line`)
- **Known field changes by status** (`field-cross`)
- **Field co-change matrix** (`cochange`)
- **Modified field count distribution** (`widths`)
- **Filter exact modification width** (`width-filter`)
- **Entries with source-side evidence** (`side`)
- **Exact selected key tuple lookup** (`key`)
- **Blank key component diagnostics** (`blanks`)
- **Unresolved residual group sizes** (`residual`)
- **Selected key mapping audit** (`mapping`)
- **Unmatched source columns** (`unmapped`)
- **Source column blank density** (`density`)
- **Exact nonblank distinct counts** (`distinct`)
- **Value-free frequency buckets** (`buckets`)
- **One-click synthetic review summary** (`demo`)
- **Download value-free review summary** (`summary`)

Counts are reconciliation entries unless a field explicitly says source rows. An unresolved entry can contain multiple original rows; its field differences remain unknown. No review summary includes cell or key values. Headers and line indexes can still be sensitive. The original comparison cards retain the source evidence. Unknown denominators are `null`, never zero.

Field/status counts use known differences in Changed, Added and Removed entries. The co-change matrix (when available) counts pairs within known Changed entries; it does not guess unresolved pairs.

Blank-key component counts use the full selected tuple and count a row once per blank component, so component counts may overlap. Residual group sizes (when available) describe post-cancellation unresolved groups; one-sided blank-key entries remain unpaired evidence.

Explicit mappings pair columns first. Among the remaining columns, matching names pair automatically. The view lists each unpaired column under its original name. Selected-key mapping audit (when available) lists the actual Before/After source names.

Blank density treats whitespace-only cells as blank and uses all source data rows as denominator.

Distinct counts use exact original nonblank text; normalization and tolerances do not alter source statistics.

Frequency buckets count distinct nonblank values occurring once, 2–4 times or 5+ times. Their denominator is the number of distinct nonblank values; values themselves never appear.

## Full comparison features and compatibility

All previous CSV features remain available: composite exact-text keys; duplicate cancellation using participating raw fields; ambiguous/blank identities retained as unresolved; ignored fields; optional non-key whitespace/case normalization; absolute numeric tolerances; explicit one-to-one column mapping; independent comma/semicolon/Tab parsing; UTF-8 files and pasted data; source swap; selected key quality; paginated evidence; type/text/known-field filters; protected visible CSV; full original-value JSON; reusable config import/export.

See [the complete established comparison guide](docs/COMPARISON_REFERENCE.md) for rules, examples, limits and configuration schema. Its original historical version headings are retained as reference. This version adds only the review view named above; no hosted server is required.

## Validation

`node --test`, `node scripts/build.cjs`, `node scripts/lint.cjs`. Each standalone attachment is rebuilt from this version’s source. See [VALIDATION.md](VALIDATION.md). [MIT](LICENSE).
