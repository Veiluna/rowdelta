# RowDelta 3.11.0

[Download this offline HTML](https://github.com/Veiluna/rowdelta/releases/download/v3.11.0/rowdelta.html) · [Try latest online](https://veiluna.github.io/rowdelta/) · [中文说明](README.md)

## Compare two pasted exports

Open the downloaded `rowdelta.html` locally, then click **English ↗** to follow these English control labels in a new tab. Choose [Before CSV](examples/inventory-before.csv) and [After CSV](examples/inventory-after.csv) in the Before and After pickers, select **id** and click **Compare files**. For your own data, use any two UTF-8 CSV exports with a shared identity column.

Expand **Paste a CSV pair**. Copy each linked CSV into its own box, choose **Preview pair**, then **Apply previewed pair** and **Compare files**. Cancelling a draft keeps the previous sources.

[Hands-on reconciliation guide and downloadable inputs](https://gist.github.com/Veiluna/1f0e3235d7e26d18eb5b4f601e8943e0)

This release in use

![RowDelta](docs/this-release.png)

## Comparison rules and advanced tools

Duplicate keys cancel only on exact original values of participating fields. Blank keys and residual ambiguity stay unresolved. Each row retains its original values and physical source lines. The filtered CSV covers all matching pages. Full JSON includes all original records.

Edit an acceptance rulebook and compare saved summary snapshots from the tools on the page.

[Comparison and config reference](docs/COMPARISON_REFERENCE.en.md) · [Validation](VALIDATION.md) · [MIT license](LICENSE)

[Rulebook and snapshot examples](https://github.com/Veiluna/rowdelta/blob/v3.9.0/README.md)
