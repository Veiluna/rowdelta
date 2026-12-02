# RowDelta v0.9.0

## What's new

**Filtered CSV export** — Export the currently filtered results as CSV, with formula protection for spreadsheet use. Exported text may carry a protective prefix, so treat the export as a review artifact.

Includes the capabilities from v0.8.0.

Formula protection may add a protective prefix to exported text. The CSV is a review export, not a byte-for-byte copy of either input.

## Try this release

Download [rowdelta.html](https://github.com/Veiluna/rowdelta/releases/download/v0.9.0/rowdelta.html), double-click it, and compare the sample [before](https://github.com/Veiluna/rowdelta/blob/v0.9.0/examples/before.csv) and [after](https://github.com/Veiluna/rowdelta/blob/v0.9.0/examples/after.csv) files from this version's source. Source users can open `index.html`. No hosted service is required.

Load [before.csv](https://github.com/Veiluna/rowdelta/blob/v0.9.0/examples/before.csv) and [after.csv](https://github.com/Veiluna/rowdelta/blob/v0.9.0/examples/after.csv), using `sku` and `warehouse` together as the key. Keep the comparison options at their defaults:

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

**导出当前筛选 CSV**：将当前筛选结果导出为 CSV，并对可能被电子表格识别为公式的文本进行保护。导出文本可能带有保护前缀，适合作为核查材料。

下载本版 `rowdelta.html` 后双击使用；源码入口为 `index.html`。完整中文使用说明见 [README.zh-CN.md](https://github.com/Veiluna/rowdelta/blob/v0.9.0/README.zh-CN.md)。

## License

MIT · Copyright © 2026 Veiluna. See [LICENSE](https://github.com/Veiluna/rowdelta/blob/v0.9.0/LICENSE).

## Candidate review fixes / 候选评审修正

Preserve applicable rules when keys change; keep file errors per source; page results, unresolved raw evidence and diagnostics at 100 items per page. Duplicate cancellation uses original values in participating fields.

改键保留适用规则；分侧保留文件错误；结果、未决原始证据及诊断每页 100 条。副本按参与比较字段原值精确抵消。

Unresolved CSV entries include every original source field, including ignored columns, as unpaired evidence. / 未决 CSV 条目包含所有原始源字段（包括忽略列），仅作为未配对证据。
