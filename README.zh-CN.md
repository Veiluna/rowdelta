# RowDelta v1.30.0

[在线体验最新版本](https://veiluna.github.io/rowdelta/) · [下载离线 HTML](https://github.com/Veiluna/rowdelta/releases/download/v1.30.0/rowdelta.html) · [完整英文说明](README.md)

**下载无单元格值的摘要**。双击单文件 `rowdelta.html`（源码入口 `index.html`），点击 **Try the sample**，在 **Local review workbench** 选择 **Download value-free review summary** 后点击 **Run review**。零依赖，离线运行。

内置示例得到 added=1、removed=1、changed=2、unchanged=1、unresolved=0；下载的重复键 CSV 示例不同，详见完整对比指南。统计单位是协调条目，未决条目可含多行。审阅面板不输出单元格或键值；原始证据仍在普通卡片。

本版累计视图：

- 变更类型汇总（`types`）
- 状态占比（`shares`）
- 匹配物理行号索引（`index`）
- 单侧物理行号定位（`line`）
- 已知字段变更交叉计数（`field-cross`）
- 字段同变矩阵（`cochange`）
- 修改字段个数分布（`widths`）
- 按修改宽度筛选（`width-filter`）
- 按源侧筛选条目（`side`）
- 精确键元组查询（`key`）
- 空键问题分量归类（`blanks`）
- 未决重复组残余规模（`residual`）
- 键映射核对（`mapping`）
- 每侧未映射字段（`unmapped`）
- 列空值密度（`density`）
- 非空不同值数（`distinct`）
- 重复值频率分桶（`buckets`）
- 合成演示一键审阅摘要（`demo`）
- 下载无单元格值的摘要（`summary`）

全量审阅独立于原有筛选。未知分母为 null；未决配对不参与已知字段差异。按侧查看保留源行号。字段名与行号本身仍可能敏感。

行号查询使用记录起始物理行号，可选择 Before/After；多行引号记录按起始行定位。

宽度筛选只统计 Changed 条目中已知修改字段个数。

精确键按所选顺序输入 JSON 字符串数组，例如 `["SKU-001"]`，按原文精确匹配。

空值密度把纯空白计为空，分母为该侧全部源记录。

不同值数按非空原文精确统计，独立于比较归一化规则。

频次分桶分母是非空不同值个数，仅报告出现1次、2–4次和5次以上的值的数量，不回显值。

原有复合键、字段忽略、归一化、数值容差、列映射、配置、分页及 CSV/JSON 导出保持可用。[完整对比指南](docs/COMPARISON_REFERENCE.md) · [英文逐步操作](README.md) · [验证](VALIDATION.md)
