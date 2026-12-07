# RowDelta 3.12.0

[Download this offline HTML](https://github.com/Veiluna/rowdelta/releases/download/v3.12.0/rowdelta.html) · [Try latest online](https://veiluna.github.io/rowdelta/) · [中文说明](README.md)

## Reconcile two order exports

Open the downloaded `rowdelta.html` locally, then click **English ↗** to follow these English control labels in a new tab. Choose [Before CSV](examples/orders-before.csv) and [After CSV](examples/orders-after.csv) in the Before and After pickers, select **order_id** and click **Compare files**. For your own data, use any two UTF-8 CSV exports with a shared identity column.

Click **Compare order example**. The two download buttons save the exact example inputs. Load them through the ordinary file pickers and compare again to reproduce the totals.

[Hands-on reconciliation guide and downloadable inputs](https://gist.github.com/Veiluna/1f0e3235d7e26d18eb5b4f601e8943e0)

This release in use

![RowDelta](docs/this-release.png)

## Comparison rules and advanced tools

Duplicate keys cancel only on exact original values of participating fields. Blank keys and residual ambiguity stay unresolved. Each row retains its original values and physical source lines. The filtered CSV covers all matching pages. Full JSON includes all original records.

Edit an acceptance rulebook and compare saved summary snapshots from the tools on the page.

[Comparison and config reference](docs/COMPARISON_REFERENCE.en.md) · [Validation](VALIDATION.md) · [MIT license](LICENSE)

[Rulebook and snapshot examples](https://github.com/Veiluna/rowdelta/blob/v3.9.0/README.md)
