# RowDelta v1.3.0

Each source independently detects comma, tab or semicolon from its header and valid CSV structure. The detected separator is shown. If multiple separators produce valid multi-column tables, choose the intended separator explicitly; single-column data uses comma. Try examples/semicolon.csv and examples/tab.tsv.

两侧根据表头与有效 CSV 结构分别探测逗号、制表符或分号，并显示结果；若多个分隔符均能解析出有效多列表格，需手动选择，单列数据按逗号处理。可试 examples/semicolon.csv 与 examples/tab.tsv。

Includes the capabilities and reviewed fixes from the preceding version. / 包含上一版功能及已评审修正。

Open index.html locally, or download rowdelta.html from this release. Run npm test and npm run lint for source checks. The examples directory contains fictional data. / 本地打开 index.html，或从发布页下载 rowdelta.html。源码检查使用 npm test 与 npm run lint；examples 仅含虚构数据。
