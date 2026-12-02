# RowDelta v1.0.0

## What's new

**Full JSON report** — Export the full, unfiltered comparison report as JSON, even when the on-screen results are filtered. Filtered CSV export remains available for the current view.

Includes the capabilities from v0.9.0.

JSON contains the full, unfiltered comparison; CSV exports the currently filtered view. Reports may contain source data.

## Try this release

Download [rowdelta.html](https://github.com/Veiluna/rowdelta/releases/download/v1.0.0/rowdelta.html), double-click it, and compare the sample [before](https://github.com/Veiluna/rowdelta/blob/v1.0.0/examples/before.csv) and [after](https://github.com/Veiluna/rowdelta/blob/v1.0.0/examples/after.csv) files from this version's source. Source users can open `index.html`. No hosted service is required.

Load [before.csv](https://github.com/Veiluna/rowdelta/blob/v1.0.0/examples/before.csv) and [after.csv](https://github.com/Veiluna/rowdelta/blob/v1.0.0/examples/after.csv), using `sku` and `warehouse` together as the key. Keep the comparison options at their defaults:

| Key | Expected evidence |
| --- | --- |
| A100 / North | One identical pair cancels; remaining `stock`: 8 → 10 |
| B200 / North | Unchanged |
| C300 / North | Removed |
| E500 / North | Added |
| D400 / North | Two records remain on each side: conflict, with source rows |
| Blank sku | Blank-key diagnostic |

CSV lines 6 and 7 hold the D400 conflict evidence on each side; line 8 has the blank key. Line numbers include the header. All inventory records are fictional.

## 中文说明

**导出全量 JSON 报告**：即使界面已筛选，仍可导出完整、未筛选的 JSON 比较报告；当前视图仍可导出为 CSV。

下载本版 `rowdelta.html` 后双击使用；源码入口为 `index.html`。完整中文使用说明见 [README.zh-CN.md](https://github.com/Veiluna/rowdelta/blob/v1.0.0/README.zh-CN.md)。

## License

MIT · Copyright © 2026 Veiluna. See [LICENSE](https://github.com/Veiluna/rowdelta/blob/v1.0.0/LICENSE).

## Candidate review fixes / 候选评审修正

Preserve applicable rules when keys change; keep file errors per source; page results, unresolved raw evidence and diagnostics at 100 items per page. Duplicate cancellation uses original values in participating fields.

改键保留适用规则；分侧保留文件错误；结果、未决原始证据及诊断每页 100 条。副本按参与比较字段原值精确抵消。

Unresolved CSV entries include every original source field, including ignored columns, as unpaired evidence. / 未决 CSV 条目包含所有原始源字段（包括忽略列），仅作为未配对证据。

Full JSON does not store the raw search phrase; its scope records only whether search was active. / 全量 JSON 不存储原始搜索词，仅记录是否启用搜索。
