# RowDelta 3.48.0

[下载本版离线工具](https://github.com/Veiluna/rowdelta/releases/download/v3.48.0/rowdelta.html) · [本版单文件](rowdelta.html) · [在线打开最新版](https://veiluna.github.io/rowdelta/) · [English](README.en.md)

## 下载逐列质量证据 JSON

双击打开 `rowdelta.html`，分别选择[旧文件 CSV](examples/quality-before.csv)和[新文件 CSV](examples/quality-after.csv)。展开 **检查源列质量**，选择 **region**，可在比较前完成检查。

点击“下载逐列质量证据 JSON”。region 两侧记录数为 10 和 9。legacy 缺失的新侧写为 missing-column，计数为 null。该文件保留列名并省略原始单元格。

[在本版浏览器实测下载的 JSON](docs/quality-evidence-example.json)

![本版浏览器操作结果](docs/this-release.png)

把两份样例替换成自己的 UTF-8 CSV，即可检查相应源列。需要比较行差异时，再选择主键并点击 **比较文件**。页面默认使用简体中文，右上角 **English ↗** 可在新标签页打开英文界面。

重复主键先按参与比较的原值精确抵消。空主键和仍有歧义的记录会保留原始数据和物理行号。列质量检查使用源数据，界面语言不会改变原值和机器可读协议。

[比较规则与实例](docs/COMPARISON_REFERENCE.md) · [验证记录](VALIDATION.md) · [MIT 许可](LICENSE)
