# RowDelta v0.5.0

## What's new

**Normalize compared values** — Optionally ignore letter case and leading or trailing whitespace when comparing values. Leave these options off when exact text matters.

Includes the capabilities from v0.4.0.

## Try this release

Download [rowdelta.html](https://github.com/Veiluna/rowdelta/releases/download/v0.5.0/rowdelta.html), double-click it, and compare the sample [before](https://github.com/Veiluna/rowdelta/blob/v0.5.0/examples/before.csv) and [after](https://github.com/Veiluna/rowdelta/blob/v0.5.0/examples/after.csv) files from this version's source. Source users can open `index.html`. No hosted service is required.

Load [before.csv](https://github.com/Veiluna/rowdelta/blob/v0.5.0/examples/before.csv) and [after.csv](https://github.com/Veiluna/rowdelta/blob/v0.5.0/examples/after.csv), using `sku` and `warehouse` together as the key. Keep the comparison options at their defaults:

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

**比较值规范化**：可选忽略值的大小写与首尾空白；需要精确文本比较时关闭这些选项。

下载本版 `rowdelta.html` 后双击使用；源码入口为 `index.html`。完整中文使用说明见 [README.zh-CN.md](https://github.com/Veiluna/rowdelta/blob/v0.5.0/README.zh-CN.md)。

## License

MIT · Copyright © 2026 Veiluna. See [LICENSE](https://github.com/Veiluna/rowdelta/blob/v0.5.0/LICENSE).

## Candidate review fixes / 候选评审修正

Preserve applicable rules when keys change; keep file errors per source; page results, unresolved raw evidence and diagnostics at 100 items per page. Duplicate cancellation uses original values in participating fields.

改键保留适用规则；分侧保留文件错误；结果、未决原始证据及诊断每页 100 条。副本按参与比较字段原值精确抵消。
