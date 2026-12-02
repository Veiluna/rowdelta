# RowDelta v0.1.0

## What's new

**Compare two CSVs by one key** — Load a before file and an after file, choose one key column, and inspect added, removed, and changed records with field-by-field differences. This version rejects duplicate keys.

This is the first release.

## Try this release

Download [rowdelta.html](https://github.com/Veiluna/rowdelta/releases/download/v0.1.0/rowdelta.html), double-click it, and compare the sample [before](https://github.com/Veiluna/rowdelta/blob/v0.1.0/examples/before.csv) and [after](https://github.com/Veiluna/rowdelta/blob/v0.1.0/examples/after.csv) files from this version's source. Source users can open `index.html`. No hosted service is required.

Load [before.csv](https://github.com/Veiluna/rowdelta/blob/v0.1.0/examples/before.csv) and [after.csv](https://github.com/Veiluna/rowdelta/blob/v0.1.0/examples/after.csv), using `sku` as the key:

| Key | Expected result |
| --- | --- |
| A100 | `stock`: 8 → 10 |
| B200 | Unchanged |
| C300 | Removed |
| E500 | Added |

Both files use unique keys. Duplicate keys are rejected in this version.

## 中文说明

**按单列键比较两份 CSV**：选择一个键列，查看新增、移除和修改记录，以及逐字段差异。本版拒绝重复键。

下载本版 `rowdelta.html` 后双击使用；源码入口为 `index.html`。完整中文使用说明见 [README.zh-CN.md](https://github.com/Veiluna/rowdelta/blob/v0.1.0/README.zh-CN.md)。

## License

MIT · Copyright © 2026 Veiluna. See [LICENSE](https://github.com/Veiluna/rowdelta/blob/v0.1.0/LICENSE).
