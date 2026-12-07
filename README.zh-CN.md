# RowDelta 3.9.0

[下载本版单文件](https://github.com/Veiluna/rowdelta/releases/download/v3.9.0/rowdelta.html) · [完整英文文档](README.md)

本版新增 **Offline snapshot difference export**，1.x 的旧入口仍可直接运行，完整旧用法保留在英文说明后半部分。

下载单个 `rowdelta.html` 到空目录，双击打开，点击 **Try the sample**，再点击 **Run rulebook demo**。在文本框编辑 JSON，导入规则簿或下载规则簿，再执行 **Run acceptance rules**。演示故意把上限设低以实际展示失败判定。只基于当前完整比较，重复键歧义保持未知；不导出单元格或键值。字段名、规则名和物理行号仍可能敏感。

手输和导入的规则簿会保留在本标签页，换文件或重算不会替换；只有显式规则演示才重置规则。CSV 比较变化后，旧判定提示重新执行。

映射并排除忽略列后，若仍有单侧列参与比较，已配对记录均有变化，未变化数必须为零。记录字段计数时，该列计数必须等于变化记录数。

快照工作区无需加载 CSV 就可导入和比较，保留两侧草稿与输出，重算 CSV 不隐藏或清空它们。点击 **Run cross-run demo** 会生成两轮不同合成输入的真实快照并对比；也可 **Save current snapshot**，只更新后一侧。规则及两侧列头口径不同时，不给出可比的记录计数增减；未记录的指标保持未知，不补成零。

未配对列清单具有独立的结构范围，列头不同时仍可明确列出清单新增或消失，不据此推导数据回归。

- Executable acceptance rulebooks
- Added-entry budgets
- Removed-entry budgets
- Changed-entry budgets
- Minimum unchanged evidence
- Per-field change budgets
- Source blank-key budgets
- Composite duplicate-group budgets
- Modification width budgets
- Downloadable acceptance decisions
- Cross-run aggregate snapshots
- Per-field snapshot deltas
- Blank-key source line deltas
- Unmapped column lifecycle
- Composite-key quality deltas
- Modification width deltas
- Co-changing field pair deltas
- Comparison semantic explanations
- Absolute delta focus
- Offline snapshot difference export
