# RowDelta 3.48.0

[Download this offline tool](https://github.com/Veiluna/rowdelta/releases/download/v3.48.0/rowdelta.html) · [Standalone file](rowdelta.html) · [Open the latest online](https://veiluna.github.io/rowdelta/) · [简体中文](README.md)

## Download column-quality evidence as JSON

Open `rowdelta.html` locally and select **English ↗** to use the English interface. Load [Before CSV](examples/quality-before.csv) and [After CSV](examples/quality-after.csv). Open **Check source column quality** and select **region** before comparing records.

Download column quality JSON. Region has 10 and 9 records. The absent after-side legacy field has status missing-column and null counts. The file keeps column names and omits original cells.

[JSON downloaded during this version’s browser check](docs/quality-evidence-example.json)

![Result in Chromium](docs/this-release.png)

Replace the samples with two UTF-8 CSV exports to inspect your own files. You can then choose key columns and run **Compare files** to reconcile individual records.

Repeated keys cancel only on exact contributing values. Empty keys and ambiguous residuals keep their originals and physical line numbers. Changing the display language preserves source values and machine-readable formats.

[Comparison and config reference](docs/COMPARISON_REFERENCE.en.md) · [Validation](VALIDATION.md) · [MIT license](LICENSE)
