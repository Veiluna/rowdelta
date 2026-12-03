# RowDelta 2.9.0

[下载本版单文件](https://github.com/Veiluna/rowdelta/releases/download/v2.9.0/rowdelta.html) · [完整英文文档](README.md)

本版新增 **Downloadable acceptance decisions**，1.x 的旧入口仍可直接运行，完整旧用法保留在英文说明后半部分。

下载单个 `rowdelta.html` 到空目录，双击打开，点击 **Try the sample**，再点击 **Run rulebook demo**。在文本框编辑 JSON，导入规则簿或下载规则簿，再执行 **Run acceptance rules**。演示故意把上限设低以实际展示失败判定。只基于当前完整比较，重复键歧义保持未知；不导出单元格或键值。字段名、规则名和物理行号仍可能敏感。

手输和导入的规则簿会保留在本标签页，换文件或重算不会替换；只有显式规则演示才重置规则。CSV 比较变化后，旧判定提示重新执行。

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
