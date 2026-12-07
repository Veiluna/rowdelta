# RowDelta 3.29.0

[下载本版离线工具](https://github.com/Veiluna/rowdelta/releases/download/v3.29.0/rowdelta.html) · [在线打开最新版](https://veiluna.github.io/rowdelta/) · [English](README.en.md)

## 导出当前筛选范围的交接摘要

双击下载的 `rowdelta.html`。分别选择[旧文件 CSV](examples/orders-before.csv)和[新文件 CSV](examples/orders-after.csv)，选 `order_id` 为主键，点击“比较文件”。使用自己的导出数据时，按相同步骤选择旧、新两份 UTF-8 CSV。

筛选 已修改 并搜索 **Ada**。展开 **下载可读交接摘要** 并下载摘要，核对 **匹配条目：1 / 5**、文件名、主键列和总数。摘要省略搜索词及原始单元格。

[实操攻略与可下载的对账案例](https://gist.github.com/Veiluna/1f0e3235d7e26d18eb5b4f601e8943e0)

![本版实测操作结果](docs/this-release.png)

## 核对与导出

重复主键先按参与比较的原值精确抵消。空主键或仍有歧义的记录会保留原始数据和物理行号。CSV 导出包含所有符合筛选的条目，完整 JSON 导出全部原始记录。

页面默认使用简体中文。点右上角 **English ↗** 可打开独立的英文标签页。原标签页保留已选择的文件和草稿。规则簿、快照和 JSON 导出的机器字段、源文件名、列名和原始值不随界面语言改变。

[比较规则与实例](docs/COMPARISON_REFERENCE.md) · [验证记录](VALIDATION.md) · [MIT 许可](LICENSE)
