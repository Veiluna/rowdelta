# RowDelta 3.49.0

[下载本版离线工具](https://github.com/Veiluna/rowdelta/releases/download/v3.49.0/rowdelta.html) · [本版单文件](rowdelta.html) · [在线打开最新版](https://veiluna.github.io/rowdelta/) · [English](README.en.md)

## 复用空字符串率验收规则

双击打开 `rowdelta.html`，分别选择[旧文件 CSV](examples/quality-before.csv)和[新文件 CSV](examples/quality-after.csv)。展开 **检查源列质量**，选择 **region**，可在比较前完成检查。

展开“设置可复用的空字符串率上限”，输入 10.5 并保存。旧文件通过，新文件超限。下载规则可在其他文件上复用。载入示例规则还可核对缺失新列的不可判定状态。

[下载示例质量约束 JSON](examples/quality-rules.json)

![本版浏览器操作结果](docs/this-release.png)

把两份样例替换成自己的 UTF-8 CSV，即可检查相应源列。需要比较行差异时，再选择主键并点击 **比较文件**。页面默认使用简体中文，右上角 **English ↗** 可在新标签页打开英文界面。

重复主键先按参与比较的原值精确抵消。空主键和仍有歧义的记录会保留原始数据和物理行号。列质量检查使用源数据，界面语言不会改变原值和机器可读协议。

[比较规则与实例](docs/COMPARISON_REFERENCE.md) · [验证记录](VALIDATION.md) · [MIT 许可](LICENSE)
