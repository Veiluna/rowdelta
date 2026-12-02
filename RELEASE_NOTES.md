# RowDelta v0.2.0

## What's new

**Cancel exact copies** — For duplicate keys, cancel identical copies first. Pair a single remaining record on each side; when both sides still have records and a pairing cannot be determined, show conflict evidence and source rows. Diagnose blank keys.

Includes the capabilities from v0.1.0.

## Try this release

Download [rowdelta.html](https://github.com/Veiluna/rowdelta/releases/download/v0.2.0/rowdelta.html), double-click it, and compare the sample [before](https://github.com/Veiluna/rowdelta/blob/v0.2.0/examples/before.csv) and [after](https://github.com/Veiluna/rowdelta/blob/v0.2.0/examples/after.csv) files from this version's source. Source users can open `index.html`. No hosted service is required.

Load [before.csv](https://github.com/Veiluna/rowdelta/blob/v0.2.0/examples/before.csv) and [after.csv](https://github.com/Veiluna/rowdelta/blob/v0.2.0/examples/after.csv), using `sku` as the key. Keep the comparison options at their defaults:

| Key | Expected evidence |
| --- | --- |
| A100 | One identical pair cancels; remaining `stock`: 8 → 10 |
| B200 | Unchanged |
| C300 | Removed |
| E500 | Added |
| D400 | Two records remain on each side: conflict, with source rows |
| Blank sku | Blank-key diagnostic |

CSV lines 6 and 7 hold the D400 conflict evidence on each side; line 8 has the blank key. Line numbers include the header. All inventory records are fictional.

## 中文说明

**先抵消完全相同的副本**：重复键组先抵消完全相同的副本；两侧各剩一条时配对。两侧仍有记录且无法确定对应关系时，展示冲突证据与源行；同时诊断空键。

下载本版 `rowdelta.html` 后双击使用；源码入口为 `index.html`。完整中文使用说明见 [README.zh-CN.md](https://github.com/Veiluna/rowdelta/blob/v0.2.0/README.zh-CN.md)。

## License

MIT · Copyright © 2026 Veiluna. See [LICENSE](https://github.com/Veiluna/rowdelta/blob/v0.2.0/LICENSE).
