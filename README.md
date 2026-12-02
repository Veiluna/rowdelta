# RowDelta v0.1.0

A local CSV comparison tool with field-level differences and a strict unique-key check.

[中文说明](README.zh-CN.md) · [Download rowdelta.html](https://github.com/Veiluna/rowdelta/releases/download/v0.1.0/rowdelta.html) · [Release notes](https://github.com/Veiluna/rowdelta/releases/tag/v0.1.0) · [MIT license](LICENSE)


## One-minute start

**Try the sample**: click this button in the app to explore the built-in example without preparing any CSV files.

1. Download **rowdelta.html** from the release above and double-click it to open it in your browser. From a source checkout, double-click **index.html**.
2. Choose the before and after CSV files.
3. Select the key column and compare. Start with the fictional files below.
4. Review field differences.

No installation, account, or server is needed for the standalone tool. Download the file first; a GitHub source preview does not run the app.

## Demo

Load [before.csv](examples/before.csv) and [after.csv](examples/after.csv), using `sku` as the key:

| Key | Expected result |
| --- | --- |
| A100 | `stock`: 8 → 10 |
| B200 | Unchanged |
| C300 | Removed |
| E500 | Added |

Both files use unique keys. Duplicate keys are rejected in this version.

## Available in v0.1.0

- **Compare two CSVs by one key** — Load a before file and an after file, choose one key column, and inspect added, removed, and changed records with field-by-field differences. This version rejects duplicate keys.

## Privacy

The standalone app reads the files you choose in your browser, with no file-upload step. You can use the downloaded HTML locally without a hosted service. Keep your local input files under your control when they contain private data.

## Scope and limits

Use RowDelta to inspect CSV snapshots such as inventory exports. Use unique keys: this release rejects duplicates. It is not a spreadsheet editor, database synchronizer, or automatic data repair tool. Inputs are UTF-8 CSV text, not Excel workbooks. Comparison options affect what counts as a difference; verify them before relying on a result. Large files depend on the memory available in your browser; no capacity or speed benchmark is claimed here.

## Download and source

- [Standalone HTML for v0.1.0](https://github.com/Veiluna/rowdelta/releases/download/v0.1.0/rowdelta.html)
- [Release page and attachments](https://github.com/Veiluna/rowdelta/releases/tag/v0.1.0)
- [Source at v0.1.0](https://github.com/Veiluna/rowdelta/tree/v0.1.0)

The release attachment is named `rowdelta.html`; the source entry point is `index.html`. This README documents local use and does not require a hosted demo.

Licensed under [MIT](LICENSE). Copyright © 2026 Veiluna.
