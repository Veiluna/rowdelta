# RowDelta 3.47.0

[下载本版离线工具](https://github.com/Veiluna/rowdelta/releases/download/v3.47.0/rowdelta.html) · [本版单文件](rowdelta.html) · [在线打开最新版](https://veiluna.github.io/rowdelta/) · [English](README.en.md)

## 从空字符串率排行进入源列详情

双击打开 `rowdelta.html`，分别选择[旧文件 CSV](examples/quality-before.csv)和[新文件 CSV](examples/quality-after.csv)。展开 **检查源列质量**，选择 **region**，可在比较前完成检查。

展开“按空字符串率变化排列共有列”，核对 amount 和 region 并列增加约 1.1111 个百分点。点击 amount 可切换详情。

![本版浏览器操作结果](docs/this-release.png)

把两份样例替换成自己的 UTF-8 CSV，即可检查相应源列。需要比较行差异时，再选择主键并点击 **比较文件**。页面默认使用简体中文，右上角 **English ↗** 可在新标签页打开英文界面。

重复主键先按参与比较的原值精确抵消。空主键和仍有歧义的记录会保留原始数据和物理行号。列质量检查使用源数据，界面语言不会改变原值和机器可读协议。

[比较规则与实例](docs/COMPARISON_REFERENCE.md) · [验证记录](VALIDATION.md) · [MIT 许可](LICENSE)
