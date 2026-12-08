# RowDelta 3.45.0

[Download this offline tool](https://github.com/Veiluna/rowdelta/releases/download/v3.45.0/rowdelta.html) · [Standalone file](rowdelta.html) · [Open the latest online](https://veiluna.github.io/rowdelta/) · [简体中文](README.md)

## Locate records above a length limit

Open `rowdelta.html` locally and select **English ↗** to use the English interface. Load [Before CSV](examples/quality-before.csv) and [After CSV](examples/quality-after.csv). Open **Check source column quality** and select **comment** before comparing records.

Open Check a maximum length and enter 2. Before has one over-limit record at line 2 and after has none. Text of length exactly 2 passes.

![Result in Chromium](docs/this-release.png)

Replace the samples with two UTF-8 CSV exports to inspect your own files. You can then choose key columns and run **Compare files** to reconcile individual records.

Repeated keys cancel only on exact contributing values. Empty keys and ambiguous residuals keep their originals and physical line numbers. Changing the display language preserves source values and machine-readable formats.

[Comparison and config reference](docs/COMPARISON_REFERENCE.en.md) · [Validation](VALIDATION.md) · [MIT license](LICENSE)
