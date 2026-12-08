# RowDelta 3.46.0

[Download this offline tool](https://github.com/Veiluna/rowdelta/releases/download/v3.46.0/rowdelta.html) · [Standalone file](rowdelta.html) · [Open the latest online](https://veiluna.github.io/rowdelta/) · [简体中文](README.md)

## Compare strict empty rates and percentage-point change

Open `rowdelta.html` locally and select **English ↗** to use the English interface. Load [Before CSV](examples/quality-before.csv) and [After CSV](examples/quality-after.csv). Open **Check source column quality** and select **region** before comparing records.

Verify 1/10 (10%) in before and 1/9 (about 11.11%) in after, a change of about +1.1111 percentage points. Both sides require records to determine a change.

![Result in Chromium](docs/this-release.png)

Replace the samples with two UTF-8 CSV exports to inspect your own files. You can then choose key columns and run **Compare files** to reconcile individual records.

Repeated keys cancel only on exact contributing values. Empty keys and ambiguous residuals keep their originals and physical line numbers. Changing the display language preserves source values and machine-readable formats.

[Comparison and config reference](docs/COMPARISON_REFERENCE.en.md) · [Validation](VALIDATION.md) · [MIT license](LICENSE)
