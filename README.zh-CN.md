# RowDelta v1.4.0

本地 CSV 比较工具：先抵消相同副本，对无法确定配对的重复键展示证据。

[English](README.md) · [下载 rowdelta.html](https://github.com/Veiluna/rowdelta/releases/download/v1.4.0/rowdelta.html) · [版本说明](https://github.com/Veiluna/rowdelta/releases/tag/v1.4.0) · [MIT 许可证](LICENSE)

![RowDelta 重复键对账界面](docs/preview.png)


## 一分钟上手

**Try the sample**：无需准备 CSV 文件，打开应用后点击此按钮即可体验内置示例。

1. 从本版发布页下载 **rowdelta.html**，双击后在浏览器中打开；下载源码后可双击 **index.html**。
2. 选择变更前、变更后的两份 CSV。
3. 选择键列并比较，建议先试下方的虚构示例。
4. 查看逐字段差异，并核对冲突与空键证据。

独立 HTML 无需安装、账号或服务器。先下载文件；GitHub 的源码预览不会运行应用。

## 示例

使用 [before.csv](examples/before.csv) 和 [after.csv](examples/after.csv)，以 `sku` 与 `warehouse` 两列 为键。保留默认比较选项：

| 键 | 预期证据 |
| --- | --- |
| A100 / North | 抵消一对相同副本，剩余 `stock` 为 8 → 10 |
| B200 / North | 不变 |
| C300 / North | 移除 |
| E500 / North | 新增 |
| D400 / North | 两侧各剩两条，无法确定配对，展示冲突与源行 |
| 空 sku | 展示空键诊断 |

两份文件的第 6、7 行是 D400 冲突证据，第 8 行为空键（行号包含表头）。这些都是虚构的库存记录。

## v1.4.0 的功能

- **按单列键比较两份 CSV**：选择一个键列，查看新增、移除和修改记录，以及逐字段差异。
- **先按参与比较字段原值精确抵消副本**：重复键组先按参与比较字段的原值精确抵消副本；两侧各剩一条时配对。两侧仍有记录且无法确定对应关系时，展示冲突证据与源行；同时诊断空键。
- **复合键**：可以选择多个列共同标识记录，例如 sku 与 warehouse；复合键组同样支持重复记录对账。
- **忽略列**：将本次核查不关心的列排除在比较范围之外。
- **比较值规范化**：可选忽略值的大小写与首尾空白；需要精确文本比较时关闭这些选项。
- **结构变化与列顺序**：查看新增及移除的字段，并检测共同列的顺序变化。
- **搜索与类型过滤**：搜索比较结果，并按结果类型过滤，缩小核查范围。
- **两侧独立分隔符**：为两份输入文件分别选择逗号、分号或 Tab 分隔符。
- **导出当前筛选 CSV**：将当前筛选结果导出为 CSV，并对可能被电子表格识别为公式的文本进行保护。导出文本可能带有保护前缀，适合作为核查材料。
- **导出全量 JSON 报告**：即使界面已筛选，仍可导出完整、未筛选的 JSON 比较报告；当前视图仍可导出为 CSV。

## 隐私

独立应用在浏览器中读取你选择的文件，没有上传文件的步骤。下载 HTML 后可以在本地使用，无需托管服务。导出报告可能包含输入数据，请按其实际内容决定是否分享。

## 适用边界

适合核查库存导出等 CSV 快照。重复键可能无法确定配对；冲突用于人工核查，不会据此猜测修改关系或自动合并。它不是电子表格编辑器、数据库同步器或自动修复工具。输入为 UTF-8 CSV 文本，不是 Excel 工作簿。比较选项会影响差异判定，使用结果前应核对设置。大文件受浏览器可用内存限制，本文不承诺未经实测的容量或速度。

## 下载与源码

- [v1.4.0 独立 HTML](https://github.com/Veiluna/rowdelta/releases/download/v1.4.0/rowdelta.html)
- [发布页及附件](https://github.com/Veiluna/rowdelta/releases/tag/v1.4.0)
- [v1.4.0 对应源码](https://github.com/Veiluna/rowdelta/tree/v1.4.0)

发布附件名为 `rowdelta.html`，源码入口为 `index.html`。以上均为本地使用方式，无需在线演示站点。

[MIT 许可证](LICENSE)，Copyright © 2026 Veiluna。

## 评审修正

文件错误分别归属于两侧来源。改键保留仍适用的忽略及归一化设置，新增键列不能继续被忽略。结果、未决源记录和诊断均按每页 100 条分页，可用上一页、下一页及页码跳转；筛选与 CSV 导出覆盖全部匹配条目，不局限当前页。重复副本按参与比较字段原值精确抵消，忽略列不参与抵消。

Unresolved CSV entries include every original source field, including ignored columns, as unpaired evidence. / 未决 CSV 条目包含所有原始源字段（包括忽略列），仅作为未配对证据。

Full JSON does not store the raw search phrase; its scope records only whether search was active. / 全量 JSON 不存储原始搜索词，仅记录是否启用搜索。

## v1.1.0

可在页面直接粘贴前后两份 CSV，分别按各侧分隔符载入；粘贴内容遵循与文件相同的校验、来源证据与纯本地处理。

## v1.2.0

可互换前后来源，同时交换已载入的数据、来源名称、分隔符及各自尚未应用的粘贴草稿；保留适用键列和比较规则，再次比较即可查看反向变更。

## v1.3.0

两侧根据表头与有效 CSV 结构分别探测逗号、制表符或分号，并显示结果；若多个分隔符均能解析出有效多列表格，需手动选择，单列数据按逗号处理。可试 examples/semicolon.csv 与 examples/tab.tsv。

## v1.4.0

可按存在已知差异的字段过滤条目，并与文本、类型筛选组合。未决组不推测字段差异，选定字段时不会纳入；CSV 导出所有页面匹配条目的全部差异字段。
