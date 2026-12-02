# RowDelta v1.11.0

The always-visible **Selected key tuple quality** panel describes the entire current key selection separately for each source: empty key rows, distinct non-empty groups, duplicate groups and all rows in those groups. Any blank or whitespace-only component makes an empty key row. Non-empty tuples keep exact original text; value normalization and numeric tolerances do not change these counts. The panel updates when keys, source mapping, configuration or source direction change. Before and After tuple labels show actual source column names in key order. The expandable candidate profiles still describe individual columns.


A local CSV comparison tool that reconciles duplicate keys without guessing which record belongs to which.

[中文说明](README.zh-CN.md) · [Download rowdelta.html](https://github.com/Veiluna/rowdelta/releases/download/v1.11.0/rowdelta.html) · [Release notes](https://github.com/Veiluna/rowdelta/releases/tag/v1.11.0) · [MIT license](LICENSE)

## One-minute start

**Try the sample**: click this button in the app to explore the built-in example without preparing any CSV files.

1. Download **rowdelta.html** from the release above and double-click it to open it in your browser. From a source checkout, double-click **index.html**.
2. Choose the before and after CSV files.
3. Select the key columns and compare. Start with the fictional files below.
4. Review field differences and any conflict or blank-key evidence.

No installation, account, or server is needed for the standalone tool. Download the file first; a GitHub source preview does not run the app.

## Demo

Load [before.csv](examples/before.csv) and [after.csv](examples/after.csv), using `sku` and `warehouse` together as the key. Keep the comparison options at their defaults:

| Key | Expected evidence |
| --- | --- |
| A100 / North | One identical pair cancels; remaining `stock`: 8 → 10 |
| B200 / North | Unchanged |
| C300 / North | Removed |
| E500 / North | Added |
| D400 / North | Two records remain on each side: conflict, with source rows |
| Blank sku | Blank-key diagnostic |

CSV lines 6 and 7 hold the D400 conflict evidence on each side; line 8 has the blank key. Line numbers include the header. All inventory records are fictional.

## Available in v1.11.0

- **Compare two CSVs by one key** — Load a before file and an after file, choose one key column, and inspect added, removed, and changed records with field-by-field differences.
- **Cancel exact copies** — For duplicate keys, cancel copies whose participating comparison fields have identical original values first. Pair a single remaining record on each side; when both sides still have records and a pairing cannot be determined, show conflict evidence and source rows. Diagnose blank keys.
- **Composite keys** — Select multiple columns to identify a record, such as sku plus warehouse. Duplicate-key reconciliation also applies to these combined keys.
- **Ignore columns** — Exclude selected columns from the comparison when their values are not relevant to your check.
- **Normalize compared values** — Optionally ignore letter case and leading or trailing whitespace when comparing values. Leave these options off when exact text matters.
- **Schema changes and column order** — Inspect added and removed fields, and detect changes to shared column order.
- **Search and type filters** — Search comparison results and filter by result type to focus the review.
- **Independent delimiters** — Choose comma, semicolon, or Tab separately for each input file.
- **Filtered CSV export** — Export the currently filtered results as CSV, with formula protection for spreadsheet use. Exported text may carry a protective prefix, so treat the export as a review artifact.
- **Full JSON report** — Export the full, unfiltered comparison report as JSON, even when the on-screen results are filtered. Filtered CSV export remains available for the current view.

## Privacy

The standalone app reads the files you choose in your browser, with no file-upload step. You can use the downloaded HTML locally without a hosted service. Share exported reports only when you intend to share their contents; they can include data from your inputs.

## Scope and limits

Use RowDelta to inspect CSV snapshots such as inventory exports. Duplicate keys can remain unresolved. A conflict is evidence to review, not a guessed update or an automatic merge. It is not a spreadsheet editor, database synchronizer, or automatic data repair tool. Inputs are UTF-8 CSV text, not Excel workbooks. Comparison options affect what counts as a difference; verify them before relying on a result. Large files depend on the memory available in your browser; no capacity or speed benchmark is claimed here.

## Download and source

- [Standalone HTML for v1.10.0](https://github.com/Veiluna/rowdelta/releases/download/v1.11.0/rowdelta.html)
- [Release page and attachments](https://github.com/Veiluna/rowdelta/releases/tag/v1.11.0)
- [Source at v1.10.0](https://github.com/Veiluna/rowdelta/tree/v1.11.0)

The release attachment is named `rowdelta.html`; the source entry point is `index.html`. This README documents local use and does not require a hosted demo.

Licensed under [MIT](LICENSE). Copyright © 2026 Veiluna.

## Review fixes

File errors remain associated with their own source. Changing keys preserves applicable ignore and normalization rules; a newly selected key cannot stay ignored. Results, unresolved source records and diagnostics use pages of 100 items, with Previous, Next and page-number navigation. Filtering and CSV export cover every matching entry, not only the current page. Original values in participating comparison fields determine duplicate cancellation; ignored columns are excluded from that match.

Unresolved CSV entries include every original source field, including ignored columns, as unpaired evidence. / 未决 CSV 条目包含所有原始源字段（包括忽略列），仅作为未配对证据。

Full JSON does not store the raw search phrase; its scope records only whether search was active. / 全量 JSON 不存储原始搜索词，仅记录是否启用搜索。

## v1.1.0

Paste a before and after CSV directly into the page; apply each side independently using its separator. Pasted input follows the same validation, source evidence and local-only handling as a file.

## v1.2.0

Swap the before and after sources, including applied data, source names, separator choices and each side’s unsubmitted paste draft. Applicable keys and comparison rules remain selected; compare again to inspect the reversed changes.

## v1.3.0

Each source independently detects comma, tab or semicolon from its header and valid CSV structure. The detected separator is shown. If multiple separators produce valid multi-column tables, choose the intended separator explicitly; single-column data uses comma. Try examples/semicolon.csv and examples/tab.tsv.

## v1.4.0

Filter reconciliation entries by a field with a known difference, combined with text and type filters. Unresolved groups have no assumed field differences and are excluded when a field is selected. CSV exports all differences of the matching entries across every page.

## v1.5.0

A field-frequency summary shows known changes, additions and removals for every participating column in the full comparison, ranked by total frequency. It remains independent of view filters and excludes unresolved pairings.

## v1.6.0

Candidate key profiles show empty-key rows, duplicate non-empty value groups, rows in those groups, and uniqueness separately for before and after. Counts describe each column individually; selecting a composite key can change uniqueness.

## v1.7.0

Set an absolute numeric tolerance per participating non-key column. Decimal comparisons are exact at the boundary and retain original text. Blanks, non-numeric values, keys and ambiguous duplicate matching are unaffected. Numeric syntax is decimal/scientific notation, at most 1024 characters and exponent magnitude 1000; whitespace follows the opt-in trim rule.

## v1.8.0

Explicitly map differently named columns one-to-one, including keys. Unmapped names stay distinct and collisions block comparison. Original source headers and values remain in JSON; CSV identifies before/after source columns. The renamed-before.csv / renamed-after.csv examples use id→account and price→cost. Swapping reverses mappings and their applicable rules. A collision in the reverse direction leaves both sources, rules, drafts and the current result in place.

## v1.9.0

Export a reproducible comparison-config JSON containing source header names, resolved delimiters, keys, ignored columns, normalization, numeric tolerances and explicit column mappings. It contains no records, source filenames, result filters or raw search phrases. Only valid comparison rules can be exported.

## v1.10.0

Import a comparison-config after loading both sources. It validates the exact ordered source headers, format, delimiters and every editable rule, then reparses locally and applies the settings together. Unsupported fields or any mismatch keep the current settings and result view unchanged. Imported composite keys appear in configuration order. Record identities and subsequent exports use that order. Review the restored rules before comparing again.

Numeric example: load [tolerance-before.csv](examples/tolerance-before.csv) and [tolerance-after.csv](examples/tolerance-after.csv), choose `id`, and set the `amount` absolute tolerance to `0.1`. Record `01` is unchanged under that rule; `02` remains changed.

Configuration example: load `renamed-before.csv` and `renamed-after.csv`, then import [mapped-config.json](examples/mapped-config.json). It restores the renamed key/value pairs and `price` tolerance `0.1`; comparison yields one unchanged entry.
