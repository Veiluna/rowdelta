# RowDelta 3.37.0 验证记录

新增行为测试在实现前失败。实现后通过完整 Node 测试，共 138 项，并通过 lint 及单文件构建。从空目录使用本版源码重建的文件与候选单文件字节相同。

使用实际 Chromium 159.0.8154.6，在 1280 和 360 CSS 像素下从磁盘载入 README 中的示例文件，完成本版中文操作，并在 1280 像素下复查英文入口。每次检查均通过原比较入口复核。360 像素为桌面 Chromium 的响应式视口。

本版单文件 SHA-256 为 `bea22ca0b5490849f0a9a4c8320956e804dc541269a7ee84df3e3c660fefa80d`。

[浏览器检查](BROWSER_VALIDATION.json) · [本版操作](README.md)

从源码目录可运行 `node --test`、`node scripts/lint.cjs` 和 `node scripts/build.cjs`。单文件离线使用无需 Node。
