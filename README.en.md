# RowDelta 3.29.0

[Download this offline HTML](https://github.com/Veiluna/rowdelta/releases/download/v3.29.0/rowdelta.html) · [Try latest online](https://veiluna.github.io/rowdelta/) · [中文说明](README.md)

## Hand off a filtered reconciliation

Open the downloaded `rowdelta.html` locally, then click **English ↗** to follow these English control labels in a new tab. Choose [Before CSV](examples/orders-before.csv) and [After CSV](examples/orders-after.csv) in the Before and After pickers, select **order_id** and click **Compare files**. For your own data, use any two UTF-8 CSV exports with a shared identity column.

Select changed entries and search for **Ada**. Under **Download a human-readable handoff**, download the summary. It reports **Matching entries: 1 of 5** with labels, keys and totals. Search text and original cells are omitted.

[Hands-on reconciliation guide and downloadable inputs](https://gist.github.com/Veiluna/1f0e3235d7e26d18eb5b4f601e8943e0)

This release in use

![RowDelta](docs/this-release.png)

## Comparison rules and advanced tools

Duplicate keys cancel only on exact original values of participating fields. Blank keys and residual ambiguity stay unresolved. Each row retains its original values and physical source lines. The filtered CSV covers all matching pages. Full JSON includes all original records.

Expand **Advanced rules, review and snapshots** to edit a rulebook or compare saved summaries.

[Comparison and config reference](docs/COMPARISON_REFERENCE.en.md) · [Validation](VALIDATION.md) · [MIT license](LICENSE)

[Rulebook and snapshot examples](https://github.com/Veiluna/rowdelta/blob/v3.9.0/README.md)
